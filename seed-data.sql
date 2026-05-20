-- ============================================
-- Smart Job Portal - Demo Seed Data
-- Run AFTER app starts (tables auto-created by Hibernate)
-- ============================================

-- Demo Users (passwords are BCrypt of "demo123")
-- BCrypt hash for "demo123": $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy

INSERT INTO users (email, password, first_name, last_name, phone, role, enabled, email_verified, skills, location, bio)
VALUES
  ('user@demo.com',
   '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
   'Alex', 'Johnson', '+91-9876543210',
   'ROLE_USER', true, true,
   'Java,React,Spring Boot,PostgreSQL,Docker',
   'Bangalore, India',
   'Fresher looking for exciting opportunities in software development.'
  ),
  ('employer@demo.com',
   '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
   'Sarah', 'Mitchell', '+91-9876543211',
   'ROLE_EMPLOYER', true, true,
   NULL, 'Mumbai, India',
   'HR Manager at TechCorp India'
  ),
  ('admin@demo.com',
   '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
   'Admin', 'User', '+91-9876543212',
   'ROLE_ADMIN', true, true,
   NULL, 'Delhi, India', 'Platform Administrator'
  );

-- Demo Jobs (posted by employer - ID 2)
INSERT INTO jobs (title, description, company, location, job_type, experience_level, salary_min, salary_max, salary_currency, skills, category, status, remote, view_count, posted_by)
VALUES
  ('Senior React Developer',
   'We are looking for an experienced React Developer to join our growing team.\n\nResponsibilities:\n- Build and maintain complex React applications\n- Collaborate with backend teams on API design\n- Code reviews and mentoring junior developers\n- Optimize application performance\n\nRequirements:\n- 3+ years of React experience\n- Strong JavaScript/TypeScript skills\n- Experience with Redux, React Query\n- Familiarity with testing (Jest, RTL)',
   'TechCorp India', 'Bangalore, India', 'FULL_TIME', 'MID_LEVEL',
   '1200000', '2000000', 'INR',
   'React,JavaScript,TypeScript,Redux,Jest',
   'Technology', 'ACTIVE', false, 145, 2),

  ('Java Spring Boot Engineer',
   'Join our backend team to build scalable microservices using Spring Boot.\n\nYou will work on:\n- REST API development\n- Database design and optimization\n- CI/CD pipeline improvements\n- Performance tuning\n\nMust have:\n- Strong Java knowledge\n- Spring Boot, Spring Security\n- PostgreSQL or MySQL\n- Docker/Kubernetes basics',
   'Infosys', 'Hyderabad, India', 'FULL_TIME', 'JUNIOR',
   '600000', '1200000', 'INR',
   'Java,Spring Boot,Spring Security,PostgreSQL,Docker',
   'Technology', 'ACTIVE', false, 89, 2),

  ('Frontend Intern - React',
   'Great opportunity for freshers to kick-start their career in web development.\n\nWhat you will do:\n- Develop UI components in React\n- Work with REST APIs\n- Participate in agile ceremonies\n- Learn from senior engineers\n\nWhat we look for:\n- B.Tech/MCA final year or recent graduate\n- Basic React/HTML/CSS knowledge\n- Enthusiasm to learn\n- Good communication skills',
   'StartupXYZ', 'Remote', 'INTERNSHIP', 'FRESHER',
   '15000', '25000', 'INR',
   'React,HTML,CSS,JavaScript',
   'Technology', 'ACTIVE', true, 312, 2),

  ('Data Analyst - Finance',
   'Analyze financial data and generate actionable insights for business teams.\n\nKey responsibilities:\n- Data cleaning and preparation\n- Dashboard creation in Power BI / Tableau\n- Statistical analysis and reporting\n- Presenting findings to stakeholders',
   'HDFC Bank', 'Mumbai, India', 'FULL_TIME', 'JUNIOR',
   '500000', '900000', 'INR',
   'SQL,Python,Excel,Power BI,Tableau',
   'Finance', 'ACTIVE', false, 67, 2),

  ('UI/UX Designer',
   'Design beautiful, intuitive user experiences for our mobile and web products.\n\nYour role:\n- User research and persona creation\n- Wireframing and prototyping in Figma\n- Design system maintenance\n- Collaboration with development team\n\nRequired:\n- 2+ years UI/UX experience\n- Proficient in Figma\n- Portfolio of shipped products\n- Mobile-first design mindset',
   'Zomato', 'Gurugram, India', 'FULL_TIME', 'MID_LEVEL',
   '800000', '1500000', 'INR',
   'Figma,UI Design,UX Research,Prototyping,Design Systems',
   'Design', 'ACTIVE', false, 201, 2),

  ('DevOps Engineer',
   'Build and maintain our cloud infrastructure and CI/CD pipelines.\n\nResponsibilities:\n- AWS infrastructure management\n- Kubernetes cluster administration\n- CI/CD pipeline automation (Jenkins/GitHub Actions)\n- Monitoring and alerting setup\n\nRequired skills:\n- AWS (EC2, ECS, RDS, S3)\n- Kubernetes, Docker\n- Terraform / Ansible\n- Linux administration',
   'Amazon India', 'Bangalore, India', 'FULL_TIME', 'SENIOR',
   '2000000', '3500000', 'INR',
   'AWS,Kubernetes,Docker,Terraform,Jenkins,Linux',
   'Technology', 'ACTIVE', false, 178, 2),

  ('Digital Marketing Manager',
   'Lead our digital marketing efforts across SEO, SEM, and social media.\n\nWhat you will do:\n- Develop and execute digital marketing strategy\n- Manage Google Ads and Meta Ads campaigns\n- SEO audit and optimization\n- Analytics and reporting\n\nRequired:\n- 3+ years in digital marketing\n- Google Ads certified\n- Strong analytical mindset',
   'Flipkart', 'Bangalore, India', 'FULL_TIME', 'MID_LEVEL',
   '700000', '1300000', 'INR',
   'SEO,Google Ads,Meta Ads,Analytics,Content Marketing',
   'Marketing', 'ACTIVE', false, 54, 2),

  ('Node.js Backend Developer',
   'Build fast and scalable REST APIs using Node.js and TypeScript.\n\nYou will:\n- Design and implement REST/GraphQL APIs\n- Write unit and integration tests\n- Database schema design\n- Performance optimization\n\nSkills required:\n- Node.js, Express or Fastify\n- TypeScript\n- MongoDB or PostgreSQL\n- Redis caching',
   'Razorpay', 'Bangalore, India', 'FULL_TIME', 'JUNIOR',
   '800000', '1500000', 'INR',
   'Node.js,TypeScript,MongoDB,PostgreSQL,Redis,REST API',
   'Technology', 'ACTIVE', true, 134, 2);
