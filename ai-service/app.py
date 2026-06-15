from flask import Flask, request, jsonify
from flask_cors import CORS
from services.skill_matcher import SkillMatcher
from services.resume_parser import ResumeParser
import os

app = Flask(__name__)
CORS(app)

skill_matcher = SkillMatcher()
resume_parser = ResumeParser()


@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'service': 'ai-service'})


@app.route('/match', methods=['POST'])
def match_skills():
    try:
        data = request.get_json()
        student_skills = data.get('student_skills', [])
        job_skills = data.get('job_skills', [])

        if not student_skills or not job_skills:
            return jsonify({'error': 'Both student_skills and job_skills are required'}), 400

        result = skill_matcher.match(student_skills, job_skills)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/parse-resume', methods=['POST'])
def parse_resume():
    try:
        if 'resume' not in request.files:
            return jsonify({'error': 'No resume file provided'}), 400

        file = request.files['resume']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400

        result = resume_parser.parse(file)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/batch-match', methods=['POST'])
def batch_match():
    """Match student skills against multiple jobs at once."""
    try:
        data = request.get_json()
        student_skills = data.get('student_skills', [])
        jobs = data.get('jobs', [])

        results = []
        for job in jobs:
            job_skills = job.get('required_skills', [])
            match_result = skill_matcher.match(student_skills, job_skills)
            match_result['job_id'] = job.get('id')
            results.append(match_result)

        results.sort(key=lambda x: x['matchScore'], reverse=True)
        return jsonify({'matches': results})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    debug = os.environ.get('FLASK_ENV', 'development') == 'development'
    app.run(host='0.0.0.0', port=port, debug=debug)
