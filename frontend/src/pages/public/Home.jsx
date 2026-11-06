const Home = () => (
  <div style={styles.homePage}>
    <section style={styles.hero}>
      <div style={styles.heroContent}>
        <span style={styles.badge}>AI-POWERED RECRUITMENT PLATFORM</span>

        <h1 style={styles.heroTitle}>
          Find the right job.
          <br />
          Find the right talent.
        </h1>

        <p style={styles.heroText}>
          AI-powered resume screening and job matching platform that connects
          job seekers with the right opportunities and helps recruiters
          discover suitable candidates faster.
        </p>

        <div style={styles.heroButtons}>
          <a href="/jobs" style={styles.primaryButton}>
            Explore Jobs
          </a>

          <a href="/register" style={styles.secondaryButton}>
            Create Account
          </a>
        </div>
      </div>
    </section>

    <section style={styles.featuresSection}>
      <div style={styles.sectionContainer}>
        <div style={styles.sectionHeader}>
          <span style={styles.smallLabel}>PLATFORM</span>

          <h2 style={styles.sectionTitle}>Smarter recruitment with AI</h2>

          <p style={styles.sectionText}>
            One platform for job discovery, resume screening, applications and
            recruitment management.
          </p>
        </div>

        <div style={styles.featureGrid}>
          <div style={styles.featureCard}>
            <h3>AI Resume Screening</h3>
            <p>
              Analyze resumes and identify relevant skills, qualifications and
              experience.
            </p>
          </div>

          <div style={styles.featureCard}>
            <h3>Smart Job Matching</h3>
            <p>
              Match candidate profiles with suitable job opportunities based
              on job requirements.
            </p>
          </div>

          <div style={styles.featureCard}>
            <h3>Recruiter Tools</h3>
            <p>
              Post jobs, manage applications and shortlist candidates
              efficiently.
            </p>
          </div>
        </div>
      </div>
    </section>
  </div>
);

const styles = {
  homePage: {
    minHeight: "100vh",
    background: "#ffffff",
    color: "#111111",
    fontFamily: "Inter, Arial, Helvetica, sans-serif",
  },
  hero: {
    padding: "100px 24px",
    background: "#fafafa",
    borderBottom: "1px solid #e5e5e5",
  },
  heroContent: {
    maxWidth: "1100px",
    margin: "0 auto",
  },
  badge: {
    display: "inline-block",
    padding: "8px 12px",
    border: "1px solid #d4d4d4",
    borderRadius: "4px",
    fontSize: "12px",
    fontWeight: "700",
    letterSpacing: "1px",
    color: "#525252",
    background: "#ffffff",
  },
  heroTitle: {
    margin: "24px 0 20px",
    fontSize: "58px",
    lineHeight: "1.05",
    fontWeight: "800",
    letterSpacing: "-2px",
    maxWidth: "850px",
  },
  heroText: {
    maxWidth: "720px",
    fontSize: "18px",
    lineHeight: "1.7",
    color: "#525252",
    marginBottom: "32px",
  },
  heroButtons: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
  },
  primaryButton: {
    display: "inline-block",
    padding: "13px 22px",
    background: "#111111",
    color: "#ffffff",
    textDecoration: "none",
    borderRadius: "6px",
    fontWeight: "600",
  },
  secondaryButton: {
    display: "inline-block",
    padding: "13px 22px",
    background: "#ffffff",
    color: "#111111",
    textDecoration: "none",
    border: "1px solid #d4d4d4",
    borderRadius: "6px",
    fontWeight: "600",
  },
  featuresSection: {
    padding: "90px 24px",
    background: "#ffffff",
  },
  sectionContainer: {
    maxWidth: "1100px",
    margin: "0 auto",
  },
  sectionHeader: {
    maxWidth: "700px",
    marginBottom: "45px",
  },
  smallLabel: {
    fontSize: "12px",
    fontWeight: "700",
    letterSpacing: "1.5px",
    color: "#737373",
  },
  sectionTitle: {
    fontSize: "38px",
    margin: "12px 0",
    letterSpacing: "-1px",
  },
  sectionText: {
    fontSize: "16px",
    lineHeight: "1.7",
    color: "#525252",
  },
  featureGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "20px",
  },
  featureCard: {
    padding: "28px",
    border: "1px solid #e5e5e5",
    borderRadius: "8px",
    background: "#ffffff",
  },
};

export default Home;