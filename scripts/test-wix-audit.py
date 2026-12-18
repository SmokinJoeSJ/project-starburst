import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location('wix_audit', Path(__file__).with_name('audit-wix-exports.py'))
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class WixAuditTest(unittest.TestCase):
    def test_bom_multiline_duplicates_and_no_record_data_in_report(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / 'contacts.csv'
            raw = '\ufeffContact ID,Email,Notes,Marketing Consent\r\n1,person@example.invalid,"Two\nlines",Subscribed\r\n2, PERSON@example.invalid ,,\r\n'
            path.write_text(raw, encoding='utf-8', newline='')
            before = path.read_bytes()
            report = module.audit(path, 'contacts')
            self.assertEqual(report['records'], 2)
            self.assertEqual(report['duplicate_identifier_counts']['Email'], 1)
            self.assertEqual(report['missing_values_in_valid_rows']['Marketing Consent'], 1)
            self.assertNotIn('person@example.invalid', json.dumps(report))
            self.assertEqual(before, path.read_bytes())
            self.assertFalse(report['import_applied'])

    def test_malformed_rows_are_reported_without_their_values(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / 'Orders.csv'
            path.write_text('Order ID,Total,Currency\n1,25.00,USD\n2,private,extra,cell\n', encoding='utf-8')
            report = module.audit(path, 'orders')
            self.assertEqual(report['records'], 2)
            self.assertEqual(report['malformed_records'], 1)
            self.assertNotIn('private', json.dumps(report))

    def test_duplicate_headers_are_rejected(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / 'contacts.csv'
            path.write_text('Email, email \na,b\n', encoding='utf-8')
            with self.assertRaises(ValueError):
                module.audit(path, 'contacts')


if __name__ == '__main__':
    unittest.main()
