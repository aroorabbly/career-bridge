import re
import io

try:
    import pypdf
    PYPDF_AVAILABLE = True
except ImportError:
    PYPDF_AVAILABLE = False


class ResumeParser:
    """Extract skills and text from uploaded PDF resumes."""

    KNOWN_SKILLS = [
        # Programming Languages
        'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust',
        'Ruby', 'PHP', 'Swift', 'Kotlin', 'Scala', 'R', 'MATLAB', 'Perl', 'Dart',

        # Frontend
        'React', 'Angular', 'Vue.js', 'Vue', 'Next.js', 'Nuxt.js', 'Svelte',
        'HTML', 'CSS', 'Sass', 'LESS', 'Tailwind CSS', 'Bootstrap', 'jQuery',
        'Redux', 'MobX', 'Webpack', 'Vite', 'Babel',

        # Backend
        'Node.js', 'Express.js', 'Express', 'Django', 'Flask', 'FastAPI',
        'Spring Boot', 'Spring', 'ASP.NET', 'Ruby on Rails', 'Laravel',
        'NestJS', 'Koa', 'Hapi',

        # Database
        'SQL', 'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'SQLite',
        'Oracle', 'Cassandra', 'DynamoDB', 'Firebase', 'Supabase',
        'NoSQL', 'GraphQL', 'Prisma', 'Sequelize', 'Mongoose',

        # DevOps & Cloud
        'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'Heroku',
        'CI/CD', 'Jenkins', 'GitHub Actions', 'GitLab CI', 'Terraform',
        'Ansible', 'Nginx', 'Apache', 'Linux', 'Bash',

        # Data Science & AI
        'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch',
        'Keras', 'scikit-learn', 'Pandas', 'NumPy', 'SciPy',
        'Data Science', 'NLP', 'Computer Vision', 'OpenCV',
        'Jupyter', 'Matplotlib', 'Seaborn', 'Tableau', 'Power BI',

        # Mobile
        'React Native', 'Flutter', 'Android', 'iOS', 'Xamarin',
        'SwiftUI', 'Jetpack Compose',

        # Tools & Others
        'Git', 'GitHub', 'GitLab', 'Bitbucket', 'Jira', 'Confluence',
        'Figma', 'Sketch', 'Adobe XD', 'Postman', 'Swagger',
        'REST API', 'WebSocket', 'gRPC', 'Microservices',
        'Agile', 'Scrum', 'Kanban', 'TDD', 'BDD',
        'Unit Testing', 'Jest', 'Mocha', 'Pytest', 'JUnit',
        'Elasticsearch', 'RabbitMQ', 'Kafka', 'Celery',
    ]

    def parse(self, file) -> dict:
        """Parse a PDF resume and extract skills."""
        if not PYPDF_AVAILABLE:
            return {
                'skills': [],
                'text': '',
                'error': 'pypdf not installed. Install with: pip install pypdf'
            }

        try:
            # Read PDF
            pdf_reader = pypdf.PdfReader(io.BytesIO(file.read()))
            text = ''
            for page in pdf_reader.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + '\n'

            if not text.strip():
                return {
                    'skills': [],
                    'text': '',
                    'error': 'Could not extract text from PDF'
                }

            # Extract skills
            found_skills = self._extract_skills(text)

            # Extract additional info
            email = self._extract_email(text)
            phone = self._extract_phone(text)

            return {
                'skills': found_skills,
                'text': text[:1000],  # First 1000 chars for preview
                'email': email,
                'phone': phone,
                'total_skills_found': len(found_skills)
            }
        except Exception as e:
            return {
                'skills': [],
                'text': '',
                'error': str(e)
            }

    def _extract_skills(self, text: str) -> list:
        """Extract known skills from resume text."""
        found = set()
        text_lower = text.lower()

        for skill in self.KNOWN_SKILLS:
            # Use lookarounds instead of \b to properly match skills with special characters (C++, C#, .NET)
            pattern = r'(?<![a-z0-9])' + re.escape(skill.lower()) + r'(?![a-z0-9])'
            if re.search(pattern, text_lower):
                found.add(skill)

        return sorted(list(found))

    def _extract_email(self, text: str) -> str:
        """Extract email address from text."""
        pattern = r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}'
        match = re.search(pattern, text)
        return match.group() if match else None

    def _extract_phone(self, text: str) -> str:
        """Extract phone number from text."""
        pattern = r'[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,4}[-\s.]?[0-9]{4,6}'
        match = re.search(pattern, text)
        return match.group() if match else None
