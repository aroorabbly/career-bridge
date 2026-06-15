require('dotenv').config({ path: '../.env' });
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function seedData() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Rahul@2006',
    database: 'smart_job_portal'
  });

  try {
    const defaultPassword = await bcrypt.hash('password123', 12);
    
    // Add Companies
    const companiesData = [
      {
        name: 'Hyderabad Public School',
        email: 'hr@hps.edu',
        industry: 'Education',
        location: 'Hyderabad, Telangana'
      },
      {
        name: 'CBIT Engineering College',
        email: 'careers@cbit.ac.in',
        industry: 'Higher Education',
        location: 'Hyderabad, Telangana'
      },
      {
        name: 'Apollo Medical College',
        email: 'recruitment@apollomedical.edu',
        industry: 'Medical Education',
        location: 'Hyderabad, Telangana'
      },
      {
        name: 'EventPro Management',
        email: 'jobs@eventpro.in',
        industry: 'Events',
        location: 'Hyderabad, Telangana'
      }
    ];

    const companyIds = {};
    for (const comp of companiesData) {
      const [res] = await connection.execute(
        `INSERT INTO companies (company_name, email, password, industry, location, description)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [comp.name, comp.email, defaultPassword, comp.industry, comp.location, `Leading institution in ${comp.industry}`]
      );
      companyIds[comp.name] = res.insertId;
    }

    // Add Jobs
    const jobsData = [
      {
        company_id: companyIds['Hyderabad Public School'],
        title: 'High School Mathematics & Science Teacher',
        description: 'Looking for an experienced teacher to handle Mathematics and Science classes for high school students. Must have strong foundational knowledge and excellent communication skills.',
        location: 'Hyderabad, Telangana',
        job_type: 'Full-Time',
        salary: '₹3,00,000 - ₹5,00,000',
        required_skills: JSON.stringify(['Teaching', 'Mathematics', 'Science', 'Communication', 'Student Management'])
      },
      {
        company_id: companyIds['CBIT Engineering College'],
        title: 'Professor of Computer Science (EAMCET College)',
        description: 'Seeking a highly qualified Professor for the Computer Science department. Responsibilities include teaching advanced courses, guiding research, and curriculum development.',
        location: 'Hyderabad, Telangana',
        job_type: 'Full-Time',
        salary: '₹12,00,000 - ₹18,00,000',
        required_skills: JSON.stringify(['Ph.D.', 'Computer Science', 'Research', 'Teaching', 'Curriculum Design'])
      },
      {
        company_id: companyIds['CBIT Engineering College'],
        title: 'Assistant Professor of Electronics',
        description: 'We are hiring an Assistant Professor for the Electronics and Communication department. Must be able to deliver engaging lectures and assist in lab sessions.',
        location: 'Hyderabad, Telangana',
        job_type: 'Full-Time',
        salary: '₹6,00,000 - ₹9,00,000',
        required_skills: JSON.stringify(['M.Tech', 'Electronics', 'Teaching', 'Lab Instruction'])
      },
      {
        company_id: companyIds['Apollo Medical College'],
        title: 'Professor of Anatomy',
        description: 'Reputed medical college looking for a Professor of Anatomy. Should have extensive teaching experience in medical colleges and strong academic credentials.',
        location: 'Hyderabad, Telangana',
        job_type: 'Full-Time',
        salary: '₹15,00,000 - ₹25,00,000',
        required_skills: JSON.stringify(['MD/MS Anatomy', 'Medical Teaching', 'Research', 'Academic Leadership'])
      },
      {
        company_id: companyIds['Apollo Medical College'],
        title: 'Assistant Professor of Pathology',
        description: 'Looking for a dedicated Assistant Professor for the Pathology department to teach medical students and assist in diagnostic procedures.',
        location: 'Hyderabad, Telangana',
        job_type: 'Full-Time',
        salary: '₹10,00,000 - ₹15,00,000',
        required_skills: JSON.stringify(['MD Pathology', 'Clinical Pathology', 'Teaching'])
      },
      {
        company_id: companyIds['EventPro Management'],
        title: 'Senior Event Manager',
        description: 'Contract-based position for a Senior Event Manager. You will be responsible for end-to-end planning and execution of corporate events, weddings, and large scale conferences.',
        location: 'Hyderabad, Telangana',
        job_type: 'Contract',
        salary: '₹40,000 - ₹60,000 per month',
        required_skills: JSON.stringify(['Event Planning', 'Vendor Management', 'Budgeting', 'Contract Negotiation', 'Project Management'])
      }
    ];

    for (const job of jobsData) {
      await connection.execute(
        `INSERT INTO jobs (company_id, title, description, location, job_type, salary, required_skills, deadline)
         VALUES (?, ?, ?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY))`,
        [job.company_id, job.title, job.description, job.location, job.job_type, job.salary, job.required_skills]
      );
    }

    console.log('Successfully seeded custom jobs into the database.');
  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    await connection.end();
  }
}

seedData();
