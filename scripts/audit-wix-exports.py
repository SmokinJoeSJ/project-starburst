"""Review Wix CSV exports locally. No network, database writes, or record import."""
import argparse
import csv
import hashlib
import io
import json
from pathlib import Path


def normalized(value):
    return ''.join(char for char in value.casefold() if char.isalnum())


def audit(path, kind):
    path = Path(path)
    if path.stat().st_size > 50 * 1024 * 1024:
        raise ValueError('Export exceeds the 50 MB review limit.')
    content = path.read_bytes()
    reader = csv.reader(io.StringIO(content.decode('utf-8-sig'), newline=''), strict=True)
    try:
        headers = next(reader)
    except StopIteration:
        raise ValueError('Export is empty.') from None
    keys = [normalized(value) for value in headers]
    if not headers or len(headers) > 250 or any(not key for key in keys) or len(set(keys)) != len(keys):
        raise ValueError('Export has empty, duplicate, or excessive column names.')
    email_columns = [i for i, key in enumerate(keys) if key.startswith('email') or key.endswith('email')]
    id_columns = [i for i, key in enumerate(keys) if key in ('id', 'contactid', 'orderid', 'ordernumber')]
    tracked = {i: {} for i in email_columns + id_columns}
    empty = [0] * len(headers)
    rows = malformed = blank = 0
    for row in reader:
        if not row or not any(value.strip() for value in row):
            blank += 1
            continue
        rows += 1
        if len(row) != len(headers):
            malformed += 1
            continue
        for i, value in enumerate(row):
            if not value.strip():
                empty[i] += 1
            if i in tracked and value.strip():
                value = value.strip().casefold() if i in email_columns else value.strip()
                tracked[i][value] = tracked[i].get(value, 0) + 1
    return {
        'kind': kind, 'file': path.name, 'bytes': len(content),
        'sha256': hashlib.sha256(content).hexdigest(), 'columns': headers,
        'records': rows, 'malformed_records': malformed, 'blank_rows': blank,
        'missing_values_in_valid_rows': dict(zip(headers, empty)),
        'duplicate_identifier_counts': {
            headers[i]: sum(count - 1 for count in values.values()) for i, values in tracked.items()
        },
        'consent_columns_for_review': [headers[i] for i, key in enumerate(keys) if any(word in key for word in ('consent', 'subscribe', 'marketing', 'label'))],
        'financial_columns_for_review': [headers[i] for i, key in enumerate(keys) if any(word in key for word in ('amount', 'total', 'currency', 'payment', 'refund', 'subscription', 'status'))],
        'import_applied': False,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for kind in ('contacts', 'orders', 'dns'):
        parser.add_argument('--' + kind, type=Path)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    sources = [(kind, getattr(args, kind)) for kind in ('contacts', 'orders', 'dns') if getattr(args, kind)]
    if not sources:
        parser.error('Provide at least one CSV export.')
    output = args.output.resolve()
    if any(output == path.resolve() for _, path in sources):
        parser.error('The report must not overwrite an original export.')
    try:
        report = {'review_only': True, 'exports': [audit(path, kind) for kind, path in sources],
                  'next_step': 'Review mappings, consent, source IDs and duplicate handling before any site-scoped import. Orders do not transfer subscriptions.'}
    except (OSError, UnicodeError, csv.Error, ValueError):
        parser.exit(1, 'Export could not be reviewed. Check encoding, headers, CSV structure, size, and file access. No records were imported.\n')
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({'review_only': True, 'exports': len(report['exports']), 'records': sum(item['records'] for item in report['exports'])}))


if __name__ == '__main__':
    main()
