from bs4 import BeautifulSoup
from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import os
from textblob import TextBlob
import google.generativeai as genai
from utils.classify_email import classification
from utils.select_action import execute_action
from selenium_driverless import webdriver
from selenium_driverless.types.by import By
import PyPDF2
import io
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Configure Gemini API
gemini_api_key = os.environ.get("GEMINI_API_KEY")

if not gemini_api_key:
    print("⚠️  WARNING: GEMINI_API_KEY not found in environment variables!")
    print("   Please create a .env file with your Gemini API key:")
    print("   GEMINI_API_KEY=your_actual_api_key_here")
    print("   Or set it as an environment variable: export GEMINI_API_KEY=your_key")
else:
    genai.configure(api_key=gemini_api_key)
    print("✅ Gemini API configured successfully")

app = Flask(__name__)
CORS(app, origins=os.environ.get("CORS_ORIGINS", "http://localhost:3000"))

@app.route('/', methods=['GET'])
def home():
    return jsonify({"status": "Server is running"})

@app.route('/process_email', methods=['POST', 'OPTIONS'])
def process_email_endpoint():
    if request.method == 'OPTIONS':
        return jsonify({'message': 'Preflight check'}), 200

    data = request.get_json()
    if not data or 'email_data' not in data or 'user_data' not in data:
        return jsonify({'error': 'Invalid request, email_data and user_data are required.'}), 400

    email_data = data['email_data']
    user_data = data['user_data']
    selected_function = data.get('function', 'classify')

    try:
        if selected_function == 'classify':
            result = process_email_classification(email_data, user_data)
        elif selected_function == 'extract':
            result = process_email_extraction(email_data, user_data)
        elif selected_function == 'reply':
            result = process_email_reply(email_data, user_data)
        elif selected_function == 'summarize':
            result = process_email_summary(email_data, user_data)
        elif selected_function == 'action':
            result = process_email_action_items(email_data, user_data)
        else:
            result = "Function not recognized. Please select a valid AI function."

        return jsonify({
            'result': result,
            'status': 'success'
        })

    except Exception as e:
        print(f"Error processing email: {e}")
        return jsonify({
            'result': f"An error occurred: {str(e)}",
            'status': 'error'
        }), 500

@app.route('/process_pdf', methods=['POST', 'OPTIONS'])
def process_pdf_endpoint():
    if request.method == 'OPTIONS':
        return jsonify({'message': 'Preflight check'}), 200

    if 'pdf_file' not in request.files:
        return jsonify({'error': 'No PDF file provided'}), 400

    pdf_file = request.files['pdf_file']
    user_data = json.loads(request.form.get('user_data', '{}'))
    selected_function = request.form.get('function', 'extract')

    if pdf_file.filename == '':
        return jsonify({'error': 'No file selected'}), 400

    if not pdf_file.filename.lower().endswith('.pdf'):
        return jsonify({'error': 'File must be a PDF'}), 400

    try:
        # Read and extract text from PDF
        pdf_text = extract_text_from_pdf(pdf_file)
        
        if not pdf_text:
            return jsonify({
                'result': 'Could not extract text from PDF. The file might be scanned or corrupted.',
                'status': 'error'
            }), 400

        # Process based on selected function
        if selected_function == 'extract':
            result = process_pdf_extraction(pdf_text, user_data)
        elif selected_function == 'summarize':
            result = process_pdf_summary(pdf_text, user_data)
        elif selected_function == 'action':
            result = process_pdf_action_items(pdf_text, user_data)
        else:
            result = process_pdf_extraction(pdf_text, user_data)  # Default to extraction

        return jsonify({
            'result': result,
            'status': 'success'
        })

    except Exception as e:
        print(f"Error processing PDF: {e}")
        return jsonify({
            'result': f"An error occurred while processing the PDF: {str(e)}",
            'status': 'error'
        }), 500

def extract_text_from_pdf(pdf_file):
    """Extract text content from PDF file"""
    try:
        pdf_reader = PyPDF2.PdfReader(io.BytesIO(pdf_file.read()))
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() + "\n"
        return text.strip()
    except Exception as e:
        print(f"Error extracting PDF text: {e}")
        return None

def process_email_classification(email_data, user_data):
    """Classify email content and determine next actions"""
    prompt = f"""
    As an AI assistant, analyze the following email content and classify it based on the user's role and context.
    
    User Information:
    - Name: {user_data.get('name', 'Unknown')}
    - Email: {user_data.get('email', 'Unknown')}
    - Role: {user_data.get('role', 'Unknown')}
    - Phone: {user_data.get('phone', 'Unknown')}
    - Company: {user_data.get('company', 'Unknown')}
    
    Email Content:
    {email_data.get('content', 'No content provided')}
    
    Please provide:
    1. Email classification (e.g., inquiry, request, complaint, follow-up, etc.)
    2. Priority level (high, medium, low)
    3. Recommended next actions
    4. Suggested response approach
    
    Format your response clearly and concisely.
    """
    
    try:
        model = genai.GenerativeModel("gemini-2.5-flash")
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        return f"Error generating classification: {str(e)}"

def process_email_extraction(email_data, user_data):
    """Extract key information from email content"""
    prompt = f"""
    You are a smart, virtural secretary. Extract key information from the following email content.
    At the beginning of every extraction, include the importance of the email to the user: **High**, **Medium**, or **Low**.

    Email Content:
    {email_data.get('content', 'No content provided')}
    
    Please extract and organize:
    1. Key dates and deadlines
    2. Important names and contact information
    3. Action items or requests
    4. Financial information (if any)
    5. Project or topic details
    
    Your response should be no longer than 5 disctinct, summarized bullet points.
    """
    
    try:
        model = genai.GenerativeModel("gemini-2.5-flash")
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        return f"Error extracting information: {str(e)}"

def process_email_reply(email_data, user_data):
    """Generate contextual reply based on email content"""
    prompt = f"""
    You are a smart, virtural secretary. Generate a professional and contextual reply to the following email, considering the user's role and context.
    Remember that the best emails are short and sweet. Also, remember that emails shouldn't sound robotic — they should be personable.

    User Information:
    - Name: {user_data.get('name', 'Unknown')}
    - Email: {user_data.get('email', 'Unknown')}
    - Role: {user_data.get('role', 'Unknown')}
    - Phone: {user_data.get('phone', 'Unknown')}
    - Company: {user_data.get('company', 'Unknown')}
    
    Email Content:
    {email_data.get('content', 'No content provided')}
    
    Please generate:
    1. A professional greeting
    2. Acknowledgment of the received email
    3. Appropriate response based on the content
    4. Professional closing
    5. Fill in the email with the appropriate information from the user data, if applicable.
    6. Always sign off with the user's name and comapny. Never include the user's email or phone number in the sign off.
    
    Make the reply contextually appropriate and professional.
    """
    
    try:
        model = genai.GenerativeModel("gemini-2.5-flash")
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        return f"Error generating reply: {str(e)}"

def process_email_summary(email_data, user_data):
    """Create concise summary of email content"""
    prompt = f"""

    You are a smart, virtural secretary. Create a concise summary of the following email content for the user, highlighting the key points.
    At the beginning of every summary, include the importance of the email to the user: **High**, **Medium**, or **Low**.

    Email Content:
    {email_data.get('content', 'No content provided')}
    
    Focus on keeping the summary **short and sweet**. Focus on action items and key points. 
    Remember that this is for the user: **second person** — not first person, not third person.

    Organize the summary into a list of bullet points.
    """
    
    try:
        model = genai.GenerativeModel("gemini-2.5-flash")
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        return f"Error generating summary: {str(e)}"

def process_email_action_items(email_data, user_data):
    """Identify and list action items from email"""
    prompt = f"""
    Identify and list all action items from the following email content.
    
    User Information:
    - Name: {user_data.get('name', 'Unknown')}
    - Email: {user_data.get('email', 'Unknown')}
    - Role: {user_data.get('role', 'Unknown')}
    - Phone: {user_data.get('phone', 'Unknown')}
    - Company: {user_data.get('company', 'Unknown')}
    
    Email Content:
    {email_data.get('content', 'No content provided')}
    
    Please identify:
    1. All action items (tasks, requests, follow-ups)
    2. Who is responsible for each action
    3. Suggested deadlines or timeframes
    4. Priority levels
    5. Any dependencies
    
    Format as a clear, actionable list.
    """
    
    try:
        model = genai.GenerativeModel("gemini-2.5-flash")
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        return f"Error identifying action items: {str(e)}"

def process_pdf_extraction(pdf_text, user_data):
    """Extract key information from PDF content"""
    prompt = f"""
    Extract key information from the following PDF content, considering the user's context.
    
    User Information:
    - Name: {user_data.get('name', 'Unknown')}
    - Email: {user_data.get('email', 'Unknown')}
    - Role: {user_data.get('role', 'Unknown')}
    - Phone: {user_data.get('phone', 'Unknown')}
    - Company: {user_data.get('company', 'Unknown')}
    
    PDF Content:
    {pdf_text[:2000]}...
    
    Please extract and organize:
    1. Key dates and deadlines
    2. Important names and contact information
    3. Financial information (amounts, costs, budgets)
    4. Project or topic details
    5. Requirements or specifications
    6. Any other relevant information
    
    Format your response in a clear, structured manner.
    """
    
    try:
        model = genai.GenerativeModel("gemini-2.5-flash")
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        return f"Error extracting PDF information: {str(e)}"

def process_pdf_summary(pdf_text, user_data):
    """Create concise summary of PDF content"""
    prompt = f"""
    Create a concise summary of the following PDF content.
    
    User Information:
    - Name: {user_data.get('name', 'Unknown')}
    - Email: {user_data.get('email', 'Unknown')}
    - Role: {user_data.get('role', 'Unknown')}
    - Phone: {user_data.get('phone', 'Unknown')}
    - Company: {user_data.get('company', 'Unknown')}
    
    PDF Content:
    {pdf_text[:2000]}...
    
    Please provide:
    1. Brief summary (2-3 sentences)
    2. Key points
    3. Main topics covered
    4. Any important details
    
    Keep the summary concise and informative.
    """
    
    try:
        model = genai.GenerativeModel("gemini-2.5-flash")
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        return f"Error generating PDF summary: {str(e)}"

def process_pdf_action_items(pdf_text, user_data):
    """Identify and list action items from PDF"""
    prompt = f"""
    Identify and list all action items from the following PDF content.
    
    User Information:
    - Name: {user_data.get('name', 'Unknown')}
    - Email: {user_data.get('email', 'Unknown')}
    - Role: {user_data.get('role', 'Unknown')}
    - Phone: {user_data.get('phone', 'Unknown')}
    - Company: {user_data.get('company', 'Unknown')}
    
    PDF Content:
    {pdf_text[:2000]}...
    
    Please identify:
    1. All action items (tasks, requirements, deliverables)
    2. Who is responsible for each action
    3. Suggested deadlines or timeframes
    4. Priority levels
    5. Any dependencies or prerequisites
    
    Format as a clear, actionable list.
    """
    
    try:
        model = genai.GenerativeModel("gemini-2.5-flash")
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        return f"Error identifying PDF action items: {str(e)}"

@app.route('/qu_call', methods=["POST", "OPTIONS"])
def qu_call():
    if request.method == 'OPTIONS':
        return jsonify({'message': 'Preflight check'}), 200

    data = request.get_json()
    if not data or 'email_data' not in data or 'user_data' not in data or 'quer' not in data:
        return jsonify({'error': 'Invalid request, email_data, user_data, and quer are required.'}), 400

    email_data = data['email_data']
    user_data = data['user_data']
    quer = data['quer']

    response = process_query(quer, email_data, user_data)
    return jsonify({'result': response})

def process_query(quer, email_data, user_data):
    email_data_str = json.dumps(email_data, indent=2)
    user_data_str = json.dumps(user_data, indent=2)

    prompt = f"""
You are an AI assistant helping a user with the following query:

"{quer}"

Use the email data and user data provided to generate a helpful response.

**Email Data**:
{email_data_str}

**User Data**:
{user_data_str}

Provide a clear and concise answer to the user's query, referencing relevant information from the email data and user data when appropriate.
"""

    try:
        model = genai.GenerativeModel("gemini-2.5-flash")
        api_response = model.generate_content(prompt)
        answer = api_response.text.strip()
        return answer

    except Exception as e:
        print(f"Error calling Gemini API: {e}")
        return "An error occurred while processing your request."

def extract_text_from_email(email_data):
    if 'payload' not in email_data or 'parts' not in email_data['payload']:
        return None
    
    for part in email_data['payload']['parts']:
        if part.get('mimeType') == "multipart/alternative" and 'parts' in part:
            for subpart in part['parts']:
                if subpart.get('mimeType') == "text/plain":
                    return subpart.get('content', None)
    return None


def analyze_sentiment(message):
    analysis = TextBlob(message)
    return analysis.sentiment.polarity

def calculate_engagement(sentiment_score, subject):
    engagement_score = sentiment_score
    if "Re:" in subject:
        engagement_score += 0.3
    return max(0, min(engagement_score, 1))

@app.route('/sen_call', methods=["POST", "OPTIONS"])
def sen_call():
    if request.method == 'OPTIONS':
        return jsonify({'message': 'Preflight check'}), 200

    data = request.get_json()
    if not data or 'email_data' not in data or 'user_data' not in data:
        return jsonify({'error': 'Invalid request, email_data, user_data, are required.'}), 400

    email_data = data['email_data']
    user_data = data['user_data']
    email_message = extract_text_from_email(email_data)

    if not email_message:
        return jsonify({'error': 'No valid message content found in email'}), 400

    sentiment_score = analyze_sentiment(email_message)
    engagement_score = calculate_engagement(sentiment_score, email_data['subject'])

    response = {
        'sentiment_score': sentiment_score,
        'engagement_score': engagement_score
    }

    return jsonify({'result': response})

@app.route('/driver_call', methods=["POST", "OPTIONS"])
async def driver_call():
    if request.method == 'OPTIONS':
        return jsonify({'message': 'Preflight check'}), 200
    
    options = webdriver.ChromeOptions()
    options.add_argument('--ignore-certificate-errors')

    async with webdriver.Chrome(options=options) as driver:
        await driver.get("https://skiplagged.com/flights/united-kingdom/istanbul/2024-11-04/2024-11-09", wait_load=True)
        
        print('logged in')
        await driver.sleep(5)
        try:
            elemOne = await driver.find_element(By.XPATH, '/html/body/section/div/div/section/div/div/div/div[2]/div/div[2]/div[3]/div[6]/div/div[2]/div[3]/p/span', timeout=10)
            print('elem one')
            elemOne = BeautifulSoup(await elemOne.source, 'html.parser').get_text(separator='\n', strip=True)
            print(elemOne)
        except:
            print('nuhh')
        await driver.sleep(5)

    return {"result": f" - Hey Mehak, November is definitely a great time in Turkey. The weather is the best, and the prices to fly are very cheap! Based on the package you selected and the Clinic's availability, the flight range that month is around {elemOne}"}

@app.route('/generate_personalized_reply', methods=['POST', 'OPTIONS'])
def generate_personalized_reply_endpoint():
    if request.method == 'OPTIONS':
        return jsonify({'message': 'Preflight check'}), 200

    data = request.get_json()
    if not data or 'email_data' not in data or 'user_data' not in data:
        return jsonify({'error': 'Invalid request, email_data and user_data are required.'}), 400

    email_data = data['email_data']
    user_data = data['user_data']

    try:
        result = generate_personalized_reply(email_data, user_data)
        return jsonify({
            'result': result,
            'status': 'success'
        })
    except Exception as e:
        print(f"Error generating personalized reply: {e}")
        return jsonify({
            'result': f"An error occurred: {str(e)}",
            'status': 'error'
        }), 500

def generate_personalized_reply(email_data, user_data):
    """Generate a personalized reply using actual user information"""
    prompt = f"""
    You are {user_data.get('name', 'Unknown')} from {user_data.get('company', 'Unknown')}.
    
    Generate a professional reply to the following email using ONLY the real information provided below.
    
    YOUR ACTUAL INFORMATION (use these exact details):
    - Name: {user_data.get('name', 'Unknown')}
    - Role: {user_data.get('role', 'Unknown')}
    - Company: {user_data.get('company', 'Unknown')}
    - Phone: {user_data.get('phone', 'Not provided')}
    - Email: {user_data.get('email', 'Unknown')}
    
    EMAIL TO REPLY TO:
    {email_data.get('content', 'No content provided')}
    
    REQUIREMENTS:
    1. Use your REAL name, company, phone, and email from the user data above
    2. Do NOT use placeholder text like "[Your Name Here]" or "[Your Phone Number Here]"
    3. If the email asks for contact details, provide the actual information
    4. Make the reply personal and specific to your actual details
    5. Keep it professional and appropriate to the email content
    
    Generate a complete, ready-to-send reply using your real information.
    """
    
    try:
        model = genai.GenerativeModel("gemini-2.5-flash")
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        return f"Error generating personalized reply: {str(e)}"

if __name__ == '__main__':
    app.run(debug=True, port=5001)
