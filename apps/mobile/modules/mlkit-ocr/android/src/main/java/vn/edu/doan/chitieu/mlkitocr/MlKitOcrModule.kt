package vn.edu.doan.chitieu.mlkitocr

import android.net.Uri
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.Text
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import kotlin.math.abs
import kotlin.math.max

/**
 * Expo Local Module bọc Google ML Kit Text Recognition v2 (bundled, 16.0.1) để đọc chữ ngoại tuyến trên Android.
 * Sắp xếp lại các dòng nhận diện theo tọa độ hàng ngang (boundingBox) để giữ đúng cấu trúc 2 cột của hóa đơn nhiệt.
 */
class MlKitOcrModule : Module() {
  private val recognizer by lazy {
    TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
  }

  override fun definition() = ModuleDefinition {
    Name("MlKitOcr")

    OnDestroy {
      recognizer.close()
    }

    AsyncFunction("recognizeTextAsync") { imageUri: String, promise: Promise ->
      val context = appContext.reactContext
      if (context == null) {
        promise.reject("MLKIT_NO_CONTEXT", "React context is unavailable.", null)
        return@AsyncFunction
      }

      try {
        val uri = when {
          imageUri.startsWith("file://") || imageUri.startsWith("content://") -> Uri.parse(imageUri)
          else -> Uri.fromFile(File(imageUri))
        }
        val image = InputImage.fromFilePath(context, uri)
        recognizer.process(image)
          .addOnSuccessListener { visionText ->
            val logicalLines = assembleLogicalRows(visionText)
            val text = if (logicalLines.isNotEmpty()) {
              logicalLines.joinToString("\n")
            } else {
              visionText.text
            }
            promise.resolve(
              mapOf(
                "text" to text,
                "lines" to logicalLines
              )
            )
          }
          .addOnFailureListener { err ->
            promise.reject("MLKIT_PROCESS_FAILED", err.message ?: "ML Kit text recognition failed.", err)
          }
      } catch (err: Exception) {
        promise.reject("MLKIT_INPUT_ERROR", err.message ?: "Could not load image for ML Kit OCR.", err)
      }
    }
  }

  /**
   * Gom các Text.Line nằm cùng một hàng ngang dựa trên tọa độ tâm dọc (`centerY`) và sắp xếp từ trái sang phải.
   * Giúp hóa đơn nhiệt 2 cột (`Phin Sua Da` bên trái, `58.000` bên phải) nằm gọn trên cùng 1 dòng cho Regex.
   */
  private fun assembleLogicalRows(visionText: Text): List<String> {
    data class PositionedLine(val text: String, val centerY: Int, val height: Int, val left: Int)

    val positioned = mutableListOf<PositionedLine>()
    for (block in visionText.textBlocks) {
      for (line in block.lines) {
        val cleaned = line.text.trim()
        if (cleaned.isEmpty()) continue
        val box = line.boundingBox
        if (box != null) {
          positioned.add(
            PositionedLine(
              text = cleaned,
              centerY = box.centerY(),
              height = max(box.height(), 12),
              left = box.left
            )
          )
        } else {
          positioned.add(PositionedLine(text = cleaned, centerY = Int.MAX_VALUE, height = 12, left = 0))
        }
      }
    }

    if (positioned.isEmpty()) return emptyList()
    positioned.sortWith(compareBy<PositionedLine> { it.centerY }.thenBy { it.left })

    val rows = mutableListOf<MutableList<PositionedLine>>()
    for (item in positioned) {
      val currentRow = rows.lastOrNull()
      if (currentRow == null) {
        rows.add(mutableListOf(item))
        continue
      }
      val anchor = currentRow.first()
      val tolerance = max(anchor.height, item.height) * 0.55
      if (item.centerY != Int.MAX_VALUE && abs(item.centerY - anchor.centerY) <= tolerance) {
        currentRow.add(item)
      } else {
        rows.add(mutableListOf(item))
      }
    }

    return rows.map { row ->
      row.sortBy { it.left }
      row.joinToString("  ") { it.text }
    }
  }
}
