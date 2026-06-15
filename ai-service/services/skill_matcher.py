from sklearn.feature_extraction.text import CountVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np


class SkillMatcher:
    """AI-powered skill matching using Jaccard Similarity and cosine similarity."""

    # Skill categories for better recommendations
    SKILL_CATEGORIES = {
        'Frontend': ['React', 'Angular', 'Vue.js', 'HTML', 'CSS', 'JavaScript', 'TypeScript', 'Tailwind CSS', 'Bootstrap', 'Next.js', 'Sass'],
        'Backend': ['Node.js', 'Express.js', 'Django', 'Flask', 'Spring Boot', 'Java', 'Python', 'PHP', 'Ruby', 'Go', 'Rust', 'C#'],
        'Database': ['SQL', 'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'NoSQL', 'GraphQL', 'Firebase'],
        'DevOps': ['Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'CI/CD', 'Jenkins', 'Terraform', 'Git', 'Linux'],
        'Data Science': ['Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'Data Science', 'NLP', 'Pandas', 'NumPy', 'R'],
        'Mobile': ['React Native', 'Flutter', 'Swift', 'Kotlin', 'Android', 'iOS'],
    }

    # Learning resources mapping
    LEARNING_RESOURCES = {
        'React': 'React Official Docs & freeCodeCamp React Course',
        'Node.js': 'Node.js Documentation & The Odin Project',
        'Python': 'Python.org Tutorial & Automate the Boring Stuff',
        'Java': 'Oracle Java Tutorials & Codecademy Java',
        'Spring Boot': 'Spring.io Guides & Baeldung Tutorials',
        'Docker': 'Docker Official Getting Started & Play with Docker',
        'AWS': 'AWS Free Tier & AWS Skill Builder',
        'Machine Learning': 'Andrew Ng ML Course on Coursera',
        'SQL': 'SQLBolt & W3Schools SQL Tutorial',
        'Git': 'Git Official Docs & Learn Git Branching',
        'Kubernetes': 'Kubernetes.io Documentation & KillerCoda',
        'TypeScript': 'TypeScript Handbook & Total TypeScript',
    }

    def match(self, student_skills: list, job_skills: list) -> dict:
        """
        Compute skill match between student and job requirements.

        Uses Jaccard Similarity as primary metric.
        """
        if not job_skills:
            return {
                'matchScore': 100,
                'missingSkills': [],
                'matchedSkills': list(student_skills),
                'recommendations': [],
                'category_gaps': {}
            }

        # Normalize skills to lowercase for comparison
        student_set = set(s.lower().strip() for s in student_skills)
        job_set = set(s.lower().strip() for s in job_skills)

        # Compute Jaccard similarity (intersection / job requirements)
        intersection = student_set & job_set
        match_score = round((len(intersection) / len(job_set)) * 100) if job_set else 0

        # Find missing and matched skills (preserve original casing)
        student_lower_map = {s.lower().strip(): s for s in student_skills}
        job_lower_map = {s.lower().strip(): s for s in job_skills}

        matched_skills = [job_lower_map[s] for s in intersection if s in job_lower_map]
        missing_skills = [job_lower_map[s] for s in (job_set - student_set) if s in job_lower_map]

        # Generate recommendations with learning resources
        recommendations = []
        for skill in missing_skills:
            resource = self.LEARNING_RESOURCES.get(skill, f'Search for {skill} tutorials online')
            recommendations.append({
                'skill': skill,
                'message': f'Learn {skill}',
                'resource': resource,
                'priority': 'high' if match_score < 50 else 'medium'
            })

        # Identify category gaps
        category_gaps = {}
        for category, skills in self.SKILL_CATEGORIES.items():
            cat_skills_lower = set(s.lower() for s in skills)
            required_in_cat = job_set & cat_skills_lower
            has_in_cat = student_set & cat_skills_lower
            if required_in_cat and not required_in_cat.issubset(has_in_cat):
                missing_in_cat = required_in_cat - has_in_cat
                category_gaps[category] = [job_lower_map.get(s, s) for s in missing_in_cat if s in job_lower_map]

        # Also compute cosine similarity for a secondary score
        cosine_score = self._cosine_match(student_skills, job_skills)

        return {
            'matchScore': match_score,
            'cosineScore': cosine_score,
            'missingSkills': missing_skills,
            'matchedSkills': matched_skills,
            'recommendations': recommendations,
            'category_gaps': category_gaps,
            'totalRequired': len(job_set),
            'totalMatched': len(intersection)
        }

    def _cosine_match(self, student_skills: list, job_skills: list) -> int:
        """Compute cosine similarity between skill sets as a secondary metric."""
        try:
            all_skills = list(set(s.lower() for s in student_skills + job_skills))
            if not all_skills:
                return 0

            student_vec = [1 if s in [sk.lower() for sk in student_skills] else 0 for s in all_skills]
            job_vec = [1 if s in [sk.lower() for sk in job_skills] else 0 for s in all_skills]

            student_arr = np.array(student_vec).reshape(1, -1)
            job_arr = np.array(job_vec).reshape(1, -1)

            similarity = cosine_similarity(student_arr, job_arr)[0][0]
            return round(similarity * 100)
        except Exception:
            return 0
