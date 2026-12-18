"""Prepare a private, reviewed Wix donation import. Does not connect or write to a database."""
import argparse
import csv
import hashlib
import io
import json
import re
from datetime import datetime
from decimal import Decimal
from pathlib import Path

SITE = '518918e1-9cca-4144-bd1a-ff190bd221f1'

def cents(value):
    if not re.fullmatch(r'\d+(?:\.\d{1,2})?', value):
        raise ValueError('Invalid monetary amount.')
    return int(Decimal(value) * 100)

def prepare(path):
    raw = Path(path).read_bytes()
    if len(raw) > 5 * 1024 * 1024:
        raise ValueError('Export too large.')
    reader = csv.DictReader(io.StringIO(raw.decode('utf-8-sig'), newline=''), strict=True)
    headers = reader.fieldnames or []
    required = {'Order number','Item','Qty','Quantity refunded','Date created','Time','Billing name','Contact email','Payment status','Payment method','Total','Currency','Refunded amount','Net amount'}
    if not required.issubset(headers) or len(headers) != len(set(headers)):
        raise ValueError('Unexpected or duplicate Wix headers.')
    file_hash = hashlib.sha256(raw).hexdigest()
    seen, rows = set(), []
    for row in reader:
        if None in row or any(v is None for v in row.values()):
            raise ValueError('Malformed row.')
        if row['Item'] != 'Donation' or row['Payment status'] != 'Paid' or row['Currency'] != 'USD' or row['Qty'] != '1' or row['Quantity refunded'] != '0':
            raise ValueError('Export needs review: not an unrefunded paid USD donation with quantity one.')
        ref = row['Order number'].strip()
        if not re.fullmatch(r'[A-Za-z0-9_-]{1,100}', ref) or ref in seen:
            raise ValueError('Missing or duplicate order identity.')
        seen.add(ref)
        amount, refund, net = (cents(row[k]) for k in ['Total','Refunded amount','Net amount'])
        if not 0 < amount <= 1000000000 or refund != 0 or net != amount:
            raise ValueError('Amount/refund/net reconciliation failed.')
        date = datetime.strptime(row['Date created'], '%b %d, %Y').date().isoformat()
        datetime.strptime(row['Time'], '%I:%M:%S %p')
        name, email, method = row['Billing name'].strip(), row['Contact email'].strip(), row['Payment method'].strip()
        if len(name)>180 or len(email)>254 or not re.fullmatch(r'[^\s@]+@[^\s@]+\.[^\s@]+',email) or not 0<len(method)<=80:
            raise ValueError('Invalid donor/payment fields.')
        record = dict(site_id=SITE,source='wix',source_record_id=ref,donated_on=date,original_time=row['Time'],donor_name=name or None,donor_email=email,amount=amount,refunded_amount=refund,net_amount=net,currency='usd',payment_status='paid',payment_method=method,source_file_sha256=file_hash)
        record['source_row_sha256'] = hashlib.sha256(json.dumps(record,sort_keys=True,separators=(',',':')).encode()).hexdigest()
        rows.append(record)
    if not rows:
        raise ValueError('Empty donation export.')
    return rows

if __name__ == '__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('input')
    parser.add_argument('--output',required=True)
    args=parser.parse_args()
    records=prepare(args.input)
    target=Path(args.output)
    target.parent.mkdir(parents=True,exist_ok=True)
    target.write_text(json.dumps(records,ensure_ascii=False),encoding='utf-8')
    print(json.dumps(dict(prepared=len(records),amount_cents=sum(x['amount'] for x in records),refunded_cents=sum(x['refunded_amount'] for x in records),paypal_count=sum(x['payment_method']=='PayPal' for x in records),import_applied=False)))
