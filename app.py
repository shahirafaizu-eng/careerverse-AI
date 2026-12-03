from flask import Flask, render_template, jsonify, request
import json
import os

app = Flask(__name__)
DATA_FILE = os.path.join(app.root_path, 'data', 'sample_data.json')

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/dashboard')
def dashboard():
    return render_template('dashboard.html')

@app.route('/roadmap')
def roadmap():
    return render_template('roadmap.html')

@app.route('/projects')
def projects():
    return render_template('projects.html')

@app.route('/tracker')
def tracker():
    return render_template('tracker.html')

@app.route('/resume')
def resume():
    return render_template('resume.html')

@app.route('/analytics')
def analytics():
    return render_template('analytics.html')

@app.route('/achievements')
def achievements():
    return render_template('achievements.html')

@app.route('/api/data', methods=['GET'])
def api_data():
    with open(DATA_FILE, 'r', encoding='utf-8') as file:
        data = json.load(file)
    return jsonify(data)

@app.route('/api/submit_resume', methods=['POST'])
def submit_resume():
    payload = request.json or {}
    try:
        with open(DATA_FILE, 'r', encoding='utf-8') as file:
            data = json.load(file)

        data['resume'] = payload.get('resume', data.get('resume', {}))

        with open(DATA_FILE, 'w', encoding='utf-8') as file:
            json.dump(data, file, indent=2)

        response = {
            'status': 'success',
            'message': 'Resume data saved successfully.',
            'received': payload
        }
    except Exception as e:
        response = {
            'status': 'error',
            'message': f'Failed to save resume: {e}'
        }
    return jsonify(response)

if __name__ == '__main__':
    app.run(debug=True)
