#!/usr/bin/env python3
"""Sinh N giao dịch giả (chi/thu) để đo hiệu năng (REQ-NFR-05). Xác định (không ngẫu nhiên thật).
Dùng: python3 gen-perf.py 5000 > perf.sql   (chạy SAU migration và SAU seed-demo.sql)
Giao dịch rải từ 2025-01-01 đến 2026-11-25, ví w_cash/w_vcb/w_momo, id bắt đầu bằng 'perf_'."""
import sys, datetime
n = int(sys.argv[1]) if len(sys.argv) > 1 else 5000
seed = 12345
def rnd():
    global seed
    seed = (seed * 1103515245 + 12345) & 0x7FFFFFFF
    return seed
wallets = ['w_cash', 'w_vcb', 'w_momo']
exp = ['cat_food', 'cat_transport', 'cat_housing', 'cat_utilities', 'cat_shopping', 'cat_entertainment', 'cat_health', 'cat_education', 'cat_gifts', 'cat_other_expense']
inc = ['cat_salary', 'cat_bonus', 'cat_side_income', 'cat_allowance', 'cat_investment', 'cat_other_income']
start = datetime.date(2025, 1, 1)
span = (datetime.date(2026, 11, 25) - start).days + 1
N = '2026-11-26T03:00:00.000Z'
print('BEGIN;')
for i in range(n):
    d = start + datetime.timedelta(days=rnd() % span)
    income = rnd() % 10 == 0
    cat = (inc if income else exp)[rnd() % (6 if income else 10)]
    amount = (1 + rnd() % 400) * 1000 * (10 if income else 1)
    w = wallets[rnd() % 3]
    kind = 'income' if income else 'expense'
    print(f"INSERT INTO transactions(id,kind,wallet_id,category_id,amount,occurred_on,note,created_at,updated_at) VALUES('perf_{i:05d}','{kind}','{w}','{cat}',{amount},'{d.isoformat()}','Giao dịch thử {i}','{N}','{N}');")
print('COMMIT;')
