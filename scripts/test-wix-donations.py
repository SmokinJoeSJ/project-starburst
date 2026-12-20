import csv
import importlib.util
import tempfile
import unittest
from pathlib import Path

spec=importlib.util.spec_from_file_location('prepare',Path(__file__).with_name('prepare-wix-donations.py'))
module=importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

class DonationImportTests(unittest.TestCase):
    def row(self):
        return {'Order number':'10001','Item':'Donation','Qty':'1','Quantity refunded':'0','Date created':'Dec 1, 2025','Time':'1:30:00 PM','Billing name':'Fictional donor','Contact email':'fixture@example.invalid','Payment status':'Paid','Payment method':'PayPal','Total':'25.10','Currency':'USD','Refunded amount':'0.00','Net amount':'25.10'}
    def prepare(self,rows):
        with tempfile.TemporaryDirectory() as temp:
            path=Path(temp)/'Orders.csv'
            with path.open('w',encoding='utf-8-sig',newline='') as stream:
                writer=csv.DictWriter(stream,fieldnames=list(rows[0]))
                writer.writeheader()
                writer.writerows(rows)
            before=path.read_bytes()
            result=module.prepare(path)
            self.assertEqual(before,path.read_bytes())
            return result
    def test_money_provenance_and_original_date(self):
        result=self.prepare([self.row()])[0]
        self.assertEqual(result['amount'],2510)
        self.assertEqual(result['donated_on'],'2025-12-01')
        self.assertEqual(result['original_time'],'1:30:00 PM')
        self.assertEqual(result['source'],'wix')
        self.assertNotIn('frequency',result)
        self.assertEqual(len(result['source_row_sha256']),64)
    def test_duplicate_orders_rejected(self):
        with self.assertRaises(ValueError):self.prepare([self.row(),self.row()])
    def test_ambiguous_orders_or_money_need_review(self):
        for key,value in [('Item','Ticket'),('Payment status','Pending'),('Currency','EUR'),('Qty','2'),('Net amount','20.00'),('Total','25.105'),('Refunded amount','1.00')]:
            row=self.row();row[key]=value
            with self.subTest(key=key),self.assertRaises(ValueError):self.prepare([row])

if __name__=='__main__':unittest.main()
