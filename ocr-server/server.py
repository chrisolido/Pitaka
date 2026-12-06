from flask import Flask, request, jsonify
from flask_cors import CORS
import pytesseract
from PIL import Image
import base64
import io
import re

app = Flask(__name__)
CORS(app)  # Allow requests from the mobile app

def extract_amount(text):
    """Extract the total amount from receipt text."""

    # Priority 1: Look for labeled total lines
    total_patterns = [
        r'(?:total|amount due|grand total|subtotal|due|ticket price|bayad|kabuuan)[:\s\n]*[p₱\s]*([0-9,]+\.?[0-9]{0,2})',
        r'[₱]\s*([0-9,]+\.[0-9]{2})',
        r'\bp\s*([0-9,]+\.[0-9]{2})',
        r'php\s*([0-9,]+\.?[0-9]*)',
    ]

    for pattern in total_patterns:
        matches = re.findall(pattern, text.lower())
        if matches:
            # Take the last valid match
            for m in reversed(matches):
                try:
                    amount = float(m.replace(',', ''))
                    if 0 < amount < 999999:
                        return f"{amount:.2f}"
                except:
                    continue

    # Priority 2: Find the largest number on receipt
    all_numbers = re.findall(r'([0-9,]+\.[0-9]{2})', text)
    if all_numbers:
        values = []
        for n in all_numbers:
            try:
                v = float(n.replace(',', ''))
                if 0 < v < 999999:
                    values.append(v)
            except:
                continue
        if values:
            return f"{max(values):.2f}"

    return ''

def guess_category(text):
    """Guess expense category from receipt text."""
    lower = text.lower()
    rules = [
        (['groceri', 'supermarket', 'sm market', 'puregold', 'robinsons', 'milk', 'bread',
          'rice', 'egg', 'chicken', 'pork', 'beef', 'vegetable', 'food', 'restaurant',
          'jollibee', 'mcdo', 'mcdonald', 'kfc', 'chowking', 'mang inasal', 'pizza',
          'burger', 'cafe', 'coffee', 'milktea', 'milk tea', 'sharetea', 'starbucks'], 'Food'),
        (['meralco', 'electric', 'maynilad', 'manila water', 'water bill', 'globe', 'smart',
          'pldt', 'internet', 'wifi', 'netflix', 'spotify', 'subscription', 'utility',
          'petron', 'shell', 'caltex'], 'Utilities'),
        (['grab', 'angkas', 'uber', 'mrt', 'lrt', 'bus', 'jeep', 'gasoline',
          'gas station', 'toll', 'parking', 'transport'], 'Transportation'),
        (['mercury', 'watsons', 'medicine', 'pharmacy', 'hospital', 'clinic',
          'doctor', 'dental', 'medical', 'vitamin', 'drug'], 'Health/medical'),
        (['rent', 'condo', 'apartment', 'homeowner', 'association dues', 'mortgage'], 'Home'),
        (['hotel', 'airbnb', 'resort', 'airline', 'cebu pacific', 'pal', 'tour', 'ticket'], 'Travel'),
        (['lotto', 'pcso', '6/42', '6/55', '6/45', '6/58', 'swertres', 'ez2', 'stl', 'inclusive of dst', 'ticket price'], 'Other'),
    ]
    for keywords, category in rules:
        if any(kw in lower for kw in keywords):
            return category
    return ''

def extract_description(text):
    """Extract merchant name from first meaningful line."""
    lines = [l.strip() for l in text.split('\n') if l.strip() and len(l.strip()) > 2]
    for line in lines[:5]:
        # Skip lines that are mostly numbers
        if not re.match(r'^[\d\s\.\,\-\:\/]+$', line) and len(line) > 3:
            return line[:40]
    return 'Receipt'

@app.route('/ocr', methods=['POST'])
def ocr():
    try:
        data = request.get_json()
        image_base64 = data.get('image', '')

        # Decode base64 image
        image_bytes = base64.b64decode(image_base64)
        image = Image.open(io.BytesIO(image_bytes))

        # Run Tesseract OCR
        text = pytesseract.image_to_string(image, config='--psm 6')
        print(f"OCR Text:\n{text}\n---")

        # Extract fields
        amount = extract_amount(text)
        category = guess_category(text)
        description = extract_description(text)

        return jsonify({
            'success': True,
            'text': text,
            'amount': amount,
            'category': category,
            'description': description,
        })

    except Exception as e:
        print(f"Error: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'message': 'Pitaka OCR server running'})

if __name__ == '__main__':
    print("🚀 Pitaka OCR Server starting on http://0.0.0.0:5001")
    print("📱 Make sure your phone is on the same WiFi as your Mac")
    app.run(host='0.0.0.0', port=5001, debug=True)
