export const expertise={
  application: ['Application security & VAPT','Web and API assessments, secure code review, OWASP Top 10 and remediation retesting.','Burp Suite, Postman, Metasploit, exploit validation'],
  research: ['Vulnerability research','I audit source code, trust boundaries, and parsers to catch bugs early. My NLTK work covers package ownership during extraction and quadratic XML parsing cost.','Python, AST parsing, GDB'],
  detection: ['Detection engineering & SOC','I normalize and score threat feeds in SQLite, export STIX 2.1 and other indicator formats, and validate detections against representative lab events.','Wazuh, auditd, FIM, SCA, STIX 2.1, MITRE ATT&CK'],
  intelligence: ['Threat intelligence','I collect, normalize, deduplicate and score indicators with time decay and TTL expiry before atomic multi-format exports.','URLhaus, Feodo Tracker, AlienVault OTX, AbuseIPDB, VirusTotal, STIX 2.1'],
  linux: ['Linux & infrastructure security','I use Wazuh SCA assessments to track hardening changes on an Arch Linux lab host, covering mount flags, privilege boundaries, kernel sysctl settings, and auditd logging.','Arch Linux, Debian, Ubuntu, PAM, SSH, systemd, UFW, Apache, Nginx'],
  tooling: ['Security tooling','I write focused Go and Python utilities without heavy dependencies. Peelr triages JavaScript files through a CLI and offline web UI, BCNR parses packet captures without libpcap, and NetPulse pulls Linux network measurements into one terminal.','Go, Python, Bash, SQLite, Docker, Git, regex, concurrent automation'],
} as const
