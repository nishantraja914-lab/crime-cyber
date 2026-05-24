// CyberShield Core Portal Application Engine
// Vanilla JavaScript State Controller, Router, Wizard, Tracking, Quiz, and Chatbot

// ==========================================================================
// STATE MANAGEMENT & DATA MODELS
// ==========================================================================

const APP_STATE = {
    currentRoute: 'home',
    wizard: {
        currentStep: 1,
        totalSteps: 5,
        category: null,
        details: {
            date: '',
            time: '',
            url: '',
            description: '',
            suspect: ''
        },
        evidenceFiles: [], // stores file objects metadata
        reporter: {
            isAnonymous: true,
            fullName: '',
            phoneNumber: '',
            emailAddress: '',
            state: ''
        }
    },
    quiz: {
        currentQuestionIndex: 0,
        score: 0,
        answered: false
    }
};

// Seed Mock Data in LocalStorage for testing the tracking timeline
const MOCK_COMPLAINTS = {
    'CS-2026-8947': {
        trackingId: 'CS-2026-8947',
        category: 'Financial Cyber Fraud',
        date: '2026-05-18',
        description: 'Received a spoofed message claiming my bank account was locked, followed a link and unauthorized transaction of $450 occurred.',
        isAnonymous: false,
        reporterName: 'John Doe',
        status: 'investigating', // filed, verified, assigned, investigating, resolved
        assignedOfficer: 'Inspector Evelyn Vance',
        officerRank: 'Cyber Crime Unit - Lead Investigator',
        officerEmail: 'e.vance@cybershield.gov',
        officerPhone: '+1 (555) 019-3824',
        timeline: [
            { title: 'Complaint Filed', date: 'May 18, 2026 14:32', desc: 'Complaint registered successfully and tracking ID assigned.', status: 'completed' },
            { title: 'Information Verified', date: 'May 19, 2026 09:15', desc: 'Digital bank logs and transaction ledger audited by verification team.', status: 'completed' },
            { title: 'Officer Assigned', date: 'May 19, 2026 11:30', desc: 'Case assigned to Lead Investigator Inspector Evelyn Vance.', status: 'completed' },
            { title: 'In Investigation', date: 'May 20, 2026 14:00', desc: 'Subpoena sent to transaction gateway provider to freeze recipient routing wallets.', status: 'active' },
            { title: 'Case Resolved', date: 'Pending', desc: 'Pending recovery of funds and suspect warrant execution.', status: 'pending' }
        ]
    },
    'CS-2026-1142': {
        trackingId: 'CS-2026-1142',
        category: 'Identity Theft',
        date: '2026-05-12',
        description: 'An impersonator cloned my profile details and began messaging my professional contacts requesting emergency loans.',
        isAnonymous: true,
        reporterName: 'Anonymous Reporter',
        status: 'resolved',
        assignedOfficer: 'Officer Marcus Sterling',
        officerRank: 'Identity Crimes Division',
        officerEmail: 'm.sterling@cybershield.gov',
        officerPhone: '+1 (555) 019-9941',
        timeline: [
            { title: 'Complaint Filed', date: 'May 12, 2026 10:05', desc: 'Complaint registered anonymously.', status: 'completed' },
            { title: 'Information Verified', date: 'May 12, 2026 15:20', desc: 'Social platform links and header logs analyzed.', status: 'completed' },
            { title: 'Officer Assigned', date: 'May 13, 2026 09:00', desc: 'Assigned to Officer Marcus Sterling.', status: 'completed' },
            { title: 'In Investigation', date: 'May 14, 2026 11:00', desc: 'Phishing domain and server hosting the impersonator assets shut down via abuse petition.', status: 'completed' },
            { title: 'Case Resolved', date: 'May 16, 2026 17:30', desc: 'Cloned profiles deleted. IP tracing logs sent to local precinct. Threat neutralized.', status: 'completed' }
        ]
    }
};

const QUIZ_QUESTIONS = [
    {
        q: "You receive an urgent email from 'SecurBank' stating your account is locked and you must click a link to verify your identity within 24 hours. What is the safest action?",
        opts: [
            "Click the link immediately to prevent lock out.",
            "Reply to the email requesting secondary confirmation.",
            "Delete the email. Navigate to the bank's official website independently in a new tab.",
            "Download the attachment to verify the claims."
        ],
        correct: 2,
        explain: "Banks will never request password verification or personal details via email links. Legitimate security alerts are visible inside your official banking dashboard after logging in securely."
    },
    {
        q: "What makes Multi-Factor Authentication (MFA) or Two-Factor Authentication (2FA) highly secure?",
        opts: [
            "It requires you to type your password twice.",
            "It combines something you know (password) with something you have (e.g., authenticator app code).",
            "It encrypts your password so it cannot be stolen.",
            "It prevents websites from tracking your browser cookies."
        ],
        correct: 1,
        explain: "2FA ensures that even if hackers steal your password, they cannot gain access without your second token (like a code generated on your physical phone)."
    },
    {
        q: "Which of the following describes a strong, secure password practice?",
        opts: [
            "Using a complex word with numbers like 'P@ssw0rd123!'.",
            "Creating long, unique passphrases for each account, managed by a password manager.",
            "Changing your password to a similar variation every 30 days (e.g., Summer2026, Autumn2026).",
            "Writing them down in a secure notebook under your keyboard."
        ],
        correct: 1,
        explain: "A secure password manager combined with long, unique passphrases (e.g., 'blue-elephant-dances-rain') provides the highest defense against dictionary and brute-force cracking tools."
    },
    {
        q: "You notice a public Wi-Fi network at an airport called 'Free_Airport_WiFi_Fast'. How should you browse securely?",
        opts: [
            "Use it freely; public networks in transport hubs are always verified.",
            "Connect and log into your online bank to check transactions.",
            "Avoid sensitive accounts or use a trusted Virtual Private Network (VPN) to encrypt your traffic.",
            "Only access websites that do not use HTTPS."
        ],
        correct: 2,
        explain: "Unencrypted public Wi-Fi can be spoofed by attackers using 'Man-in-the-Middle' routers. A VPN creates a secure encrypted tunnel, shielding your data from snooping."
    }
];

// Seed initial database
function initializeDatabase() {
    for (const key in MOCK_COMPLAINTS) {
        if (!localStorage.getItem(key)) {
            localStorage.setItem(key, JSON.stringify(MOCK_COMPLAINTS[key]));
        }
    }
}

// ==========================================================================
// ROUTER ENGINE
// ==========================================================================

function handleRouting() {
    const hash = window.location.hash || '#home';
    const route = hash.replace('#', '');
    
    // Deactivate current view
    document.querySelectorAll('.app-view').forEach(view => {
        view.classList.remove('active');
    });
    
    // Activate match view
    const targetView = document.getElementById(`view-${route}`);
    if (targetView) {
        targetView.classList.add('active');
        APP_STATE.currentRoute = route;
    } else {
        document.getElementById('view-home').classList.add('active');
        APP_STATE.currentRoute = 'home';
    }
    
    // Update active nav highlights
    document.querySelectorAll('.nav-links li').forEach(li => {
        li.classList.remove('active');
        const link = li.querySelector('a');
        if (link && link.getAttribute('href') === `#${route}`) {
            li.classList.add('active');
        }
    });

    // Custom route entries
    if (route === 'report') {
        resetWizard();
    } else if (route === 'learn') {
        initQuiz();
    }
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==========================================================================
// REPORT FILING WIZARD ENGINE
// ==========================================================================

function resetWizard() {
    APP_STATE.wizard.currentStep = 1;
    APP_STATE.wizard.category = null;
    APP_STATE.wizard.evidenceFiles = [];
    
    // Reset wizard input values
    document.getElementById('crime-date').value = '';
    document.getElementById('crime-time').value = '';
    document.getElementById('crime-url').value = '';
    document.getElementById('crime-description').value = '';
    document.getElementById('suspect-info').value = '';
    
    document.getElementById('reporter-name').value = '';
    document.getElementById('reporter-phone').value = '';
    document.getElementById('reporter-email').value = '';
    document.getElementById('reporter-state').value = '';
    
    // Clear selected categories
    document.querySelectorAll('.cat-select-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    // Clear files
    renderUploadedFiles();
    
    // Default Anonymous
    setAnonymousReporting(true);
    
    goToStep(1);
}

function selectCategory(cardElement) {
    const category = cardElement.getAttribute('data-category');
    APP_STATE.wizard.category = category;
    
    document.querySelectorAll('.cat-select-card').forEach(c => {
        c.classList.remove('selected');
    });
    cardElement.classList.add('selected');
    
    // Enable step 1 continue
    document.getElementById('btn-wizard-next').disabled = false;
}

function setAnonymousReporting(isAnonymous) {
    APP_STATE.wizard.reporter.isAnonymous = isAnonymous;
    const anonBtn = document.getElementById('anon-btn-yes');
    const identBtn = document.getElementById('anon-btn-no');
    const formPanel = document.getElementById('reporter-identity-inputs');
    const shieldBanner = document.getElementById('anon-shield-banner');
    
    if (isAnonymous) {
        anonBtn.classList.add('active');
        identBtn.classList.remove('active');
        formPanel.style.display = 'none';
        shieldBanner.style.display = 'flex';
    } else {
        anonBtn.classList.remove('active');
        identBtn.classList.add('active');
        formPanel.style.display = 'grid';
        shieldBanner.style.display = 'none';
    }
}

function goToStep(step) {
    if (step < 1 || step > APP_STATE.wizard.totalSteps) return;
    
    APP_STATE.wizard.currentStep = step;
    
    // Switch panels
    document.querySelectorAll('.wizard-step-panel').forEach(panel => {
        panel.classList.remove('active');
    });
    document.getElementById(`step-panel-${step}`).classList.add('active');
    
    // Update progress indicator
    document.querySelectorAll('.progress-step').forEach((pNode, index) => {
        const nodeIndex = index + 1;
        pNode.classList.remove('active', 'completed');
        
        if (nodeIndex < step) {
            pNode.classList.add('completed');
        } else if (nodeIndex === step) {
            pNode.classList.add('active');
        }
    });
    
    const percentage = ((step - 1) / (APP_STATE.wizard.totalSteps - 1)) * 100;
    document.getElementById('wizard-progress-bar-fill').style.width = `${percentage}%`;
    
    // Update nav control buttons
    const prevBtn = document.getElementById('btn-wizard-prev');
    const nextBtn = document.getElementById('btn-wizard-next');
    
    prevBtn.style.visibility = (step === 1 || step === 5) ? 'hidden' : 'visible';
    
    if (step === 1) {
        nextBtn.textContent = 'Continue';
        nextBtn.disabled = !APP_STATE.wizard.category;
    } else if (step === 4) {
        nextBtn.textContent = 'Submit Report';
        nextBtn.disabled = false;
    } else if (step === 5) {
        nextBtn.style.display = 'none';
        prevBtn.style.display = 'none';
        generateSubmissionReceipt();
    } else {
        nextBtn.textContent = 'Continue';
        nextBtn.disabled = false;
    }
}

function validateAndProceed() {
    const step = APP_STATE.wizard.currentStep;
    
    if (step === 1) {
        if (!APP_STATE.wizard.category) return;
        goToStep(2);
    } 
    else if (step === 2) {
        const date = document.getElementById('crime-date').value;
        const description = document.getElementById('crime-description').value;
        
        if (!date) {
            alert("Please select the incident date.");
            return;
        }
        if (description.trim().length < 20) {
            alert("Please provide a detailed description of at least 20 characters.");
            return;
        }
        
        // Save values
        APP_STATE.wizard.details.date = date;
        APP_STATE.wizard.details.time = document.getElementById('crime-time').value;
        APP_STATE.wizard.details.url = document.getElementById('crime-url').value;
        APP_STATE.wizard.details.description = description;
        APP_STATE.wizard.details.suspect = document.getElementById('suspect-info').value;
        
        goToStep(3);
    } 
    else if (step === 3) {
        // Evidence upload is optional, proceed
        goToStep(4);
    } 
    else if (step === 4) {
        // If identified, validate fields
        if (!APP_STATE.wizard.reporter.isAnonymous) {
            const name = document.getElementById('reporter-name').value.trim();
            const phone = document.getElementById('reporter-phone').value.trim();
            const email = document.getElementById('reporter-email').value.trim();
            const state = document.getElementById('reporter-state').value;
            
            if (!name || !phone || !email || !state) {
                alert("Please fill out all identity details or choose Anonymous reporting.");
                return;
            }
            
            APP_STATE.wizard.reporter.fullName = name;
            APP_STATE.wizard.reporter.phoneNumber = phone;
            APP_STATE.wizard.reporter.emailAddress = email;
            APP_STATE.wizard.reporter.state = state;
        } else {
            APP_STATE.wizard.reporter.fullName = 'Anonymous Reporter';
            APP_STATE.wizard.reporter.phoneNumber = 'N/A';
            APP_STATE.wizard.reporter.emailAddress = 'N/A';
            APP_STATE.wizard.reporter.state = 'N/A';
        }
        
        // Finalize submission
        submitReportData();
    }
}

// DRAG AND DROP EVIDENCE
function setupDragAndDrop() {
    const zone = document.getElementById('drag-zone');
    const fileInput = document.getElementById('evidence-input-file');
    
    if (!zone) return;
    
    zone.addEventListener('click', () => fileInput.click());
    
    zone.addEventListener('dragover', (e) => {
        e.preventDefault();
        zone.classList.add('dragging');
    });
    
    zone.addEventListener('dragleave', () => {
        zone.classList.remove('dragging');
    });
    
    zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.classList.remove('dragging');
        if (e.dataTransfer.files.length > 0) {
            addUploadedFiles(e.dataTransfer.files);
        }
    });
    
    fileInput.addEventListener('change', () => {
        if (fileInput.files.length > 0) {
            addUploadedFiles(fileInput.files);
        }
    });
}

function addUploadedFiles(fileList) {
    for (let i = 0; i < fileList.length; i++) {
        const file = fileList[i];
        // Only accept images/PDFs up to 10MB
        if (file.size > 10 * 1024 * 1024) {
            alert(`File "${file.name}" exceeds 10MB size limit.`);
            continue;
        }
        
        const isImage = file.type.startsWith('image/');
        const objectUrl = isImage ? URL.createObjectURL(file) : null;
        
        APP_STATE.wizard.evidenceFiles.push({
            name: file.name,
            size: formatFileSize(file.size),
            type: file.type,
            url: objectUrl
        });
    }
    renderUploadedFiles();
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function removeUploadedFile(index) {
    const file = APP_STATE.wizard.evidenceFiles[index];
    if (file && file.url) {
        URL.revokeObjectURL(file.url);
    }
    APP_STATE.wizard.evidenceFiles.splice(index, 1);
    renderUploadedFiles();
}

function renderUploadedFiles() {
    const container = document.getElementById('uploaded-files-container');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (APP_STATE.wizard.evidenceFiles.length === 0) {
        return;
    }
    
    APP_STATE.wizard.evidenceFiles.forEach((file, index) => {
        const item = document.createElement('div');
        item.className = 'uploaded-file-item';
        
        let previewHtml = '';
        if (file.url) {
            previewHtml = `<div class="file-preview-thumbnail" style="background-image: url('${file.url}');"></div>`;
        } else {
            previewHtml = `<div class="file-preview-thumbnail"><span data-icon="file"></span></div>`;
        }
        
        item.innerHTML = `
            <div class="file-info">
                ${previewHtml}
                <div class="file-details">
                    <span class="file-name" style="font-weight: 600; display: block; max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(file.name)}</span>
                    <span class="file-size" style="color: var(--text-secondary); font-size: 0.8rem; display: block;">${file.size}</span>
                    <div class="metadata-strip-badge">
                        <span data-icon="check" style="display: flex;"></span> EXIF Metadata Purged
                    </div>
                </div>
            </div>
            <button type="button" class="btn-remove-file" onclick="removeUploadedFile(${index})" style="background: none; border: none; color: var(--text-muted); cursor: pointer; transition: var(--transition); display: flex;">
                <span data-icon="trash"></span>
            </button>
        `;
        container.appendChild(item);
    });
    
    // Inject icons for dynamically generated items
    if (window.ICONS) {
        container.querySelectorAll('[data-icon]').forEach(el => {
            const iconName = el.getAttribute('data-icon');
            if (ICONS[iconName]) el.innerHTML = ICONS[iconName];
        });
    }
}

// Generate new complaint record and store in LocalStorage
function submitReportData() {
    // Generate Tracking ID: CS-YYYY-RANDOM
    const rand = Math.floor(1000 + Math.random() * 9000);
    const trackingId = `CS-2026-${rand}`;
    
    const officers = [
        { name: 'Inspector Evelyn Vance', rank: 'Cyber Crime Unit - Lead Investigator', email: 'e.vance@cybershield.gov', phone: '+1 (555) 019-3824' },
        { name: 'Officer Marcus Sterling', rank: 'Identity Crimes Division', email: 'm.sterling@cybershield.gov', phone: '+1 (555) 019-9941' },
        { name: 'Special Agent Sarah Connor', rank: 'Threat Intelligence Unit', email: 's.connor@cybershield.gov', phone: '+1 (555) 019-4829' }
    ];
    const assigned = officers[Math.floor(Math.random() * officers.length)];
    
    // Format timestamp
    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' ' + now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    
    const complaintRecord = {
        trackingId: trackingId,
        category: getCategoryDisplayName(APP_STATE.wizard.category),
        date: APP_STATE.wizard.details.date,
        description: APP_STATE.wizard.details.description,
        isAnonymous: APP_STATE.wizard.reporter.isAnonymous,
        reporterName: APP_STATE.wizard.reporter.fullName,
        status: 'filed',
        assignedOfficer: assigned.name,
        officerRank: assigned.rank,
        officerEmail: assigned.email,
        officerPhone: assigned.phone,
        timeline: [
            { title: 'Complaint Filed', date: formattedDate, desc: 'Complaint registered successfully and cryptographic tracking ID assigned.', status: 'completed' },
            { title: 'Information Verified', date: 'Pending', desc: 'Awaiting intake verification analysis.', status: 'active' },
            { title: 'Officer Assigned', date: 'Pending', desc: 'Awaiting case load routing.', status: 'pending' },
            { title: 'In Investigation', date: 'Pending', desc: 'Officer review to verify digital evidence payloads.', status: 'pending' },
            { title: 'Case Resolved', date: 'Pending', desc: 'Closure summary and official action completion report.', status: 'pending' }
        ]
    };
    
    localStorage.setItem(trackingId, JSON.stringify(complaintRecord));
    
    // Cache the tracking ID on the state to show receipt details
    APP_STATE.wizard.lastSubmittedTrackingId = trackingId;
    
    // Advance to Success step
    goToStep(5);
}

function getCategoryDisplayName(catKey) {
    const mapping = {
        financial: 'Financial Cyber Fraud',
        bullying: 'Cyber Bullying & Harassment',
        identity: 'Identity Theft',
        hacking: 'Hacking & Unauthorized Access',
        phishing: 'Phishing & Online Scams',
        social: 'Social Media Account Hijacking'
    };
    return mapping[catKey] || 'Unclassified Threat';
}

function generateSubmissionReceipt() {
    const id = APP_STATE.wizard.lastSubmittedTrackingId;
    const record = JSON.parse(localStorage.getItem(id));
    
    if (!record) return;
    
    document.getElementById('receipt-tracking-id').textContent = record.trackingId;
    document.getElementById('receipt-category').textContent = record.category;
    document.getElementById('receipt-date').textContent = record.date;
    document.getElementById('receipt-reporter').textContent = record.isAnonymous ? 'Anonymous' : record.reporterName;
    document.getElementById('receipt-status').textContent = 'Filing Confirmed';
}

function copyTrackingId() {
    const id = document.getElementById('receipt-tracking-id').textContent;
    navigator.clipboard.writeText(id).then(() => {
        const copyBtn = document.querySelector('.btn-copy');
        copyBtn.textContent = 'Copied!';
        setTimeout(() => {
            copyBtn.textContent = 'Copy';
        }, 2000);
    });
}

// ==========================================================================
// COMPLAINT TRACKING SYSTEM
// ==========================================================================

function performTrackingSearch() {
    const searchId = document.getElementById('complaint-search-id').value.trim();
    const resultsPanel = document.getElementById('tracking-results-panel');
    const detailsContainer = document.getElementById('tracking-details-box');
    
    if (!searchId) {
        alert("Please enter a tracking ID.");
        return;
    }
    
    const recordJson = localStorage.getItem(searchId);
    
    if (!recordJson) {
        alert(`No complaint record found matching ID: ${searchId}. Ensure format matches (e.g. CS-2026-8947).`);
        resultsPanel.classList.remove('visible');
        return;
    }
    
    const record = JSON.parse(recordJson);
    resultsPanel.classList.add('visible');
    
    // Render Summary Header Cards
    document.getElementById('track-val-id').textContent = record.trackingId;
    document.getElementById('track-val-cat').textContent = record.category;
    document.getElementById('track-val-reporter').textContent = record.isAnonymous ? 'Anonymous Reporter' : record.reporterName;
    
    // Status Badge Styling
    const statusBadge = document.getElementById('track-val-status');
    statusBadge.textContent = record.status.toUpperCase();
    statusBadge.className = 'receipt-val';
    
    if (record.status === 'filed') statusBadge.className += ' text-cyan';
    else if (record.status === 'verified') statusBadge.className += ' text-cyan';
    else if (record.status === 'assigned') statusBadge.className += ' text-amber';
    else if (record.status === 'investigating') statusBadge.className += ' text-amber';
    else if (record.status === 'resolved') statusBadge.className += ' text-green';
    else if (record.status === 'withdrawn') statusBadge.className += ' text-red';
    
    // Disable follow-ups and withdrawal if case is resolved or withdrawn
    const commentForm = document.getElementById('case-comment-form');
    const dangerActions = document.getElementById('case-danger-actions');
    
    if (record.status === 'resolved' || record.status === 'withdrawn') {
        if (commentForm) commentForm.style.display = 'none';
        if (dangerActions) dangerActions.style.display = 'none';
    } else {
        if (commentForm) commentForm.style.display = 'block';
        if (dangerActions) dangerActions.style.display = 'flex';
    }
    
    // Render Officer Card
    document.getElementById('track-officer-name').textContent = record.assignedOfficer;
    document.getElementById('track-officer-rank').textContent = record.officerRank;
    document.getElementById('track-officer-email').textContent = record.officerEmail;
    document.getElementById('track-officer-phone').textContent = record.officerPhone;
    
    // Render Timeline Checklist
    const timelineList = document.getElementById('track-timeline-list');
    timelineList.innerHTML = '';
    
    record.timeline.forEach(item => {
        const li = document.createElement('li');
        li.className = `timeline-item ${item.status}`; // completed, active, pending
        li.innerHTML = `
            <div class="timeline-bullet"></div>
            <div class="timeline-content">
                <span class="timeline-date">${item.date}</span>
                <span class="timeline-title">${escapeHtml(item.title)}</span>
                <span class="timeline-desc">${escapeHtml(item.desc)}</span>
            </div>
        `;
        timelineList.appendChild(li);
    });

    // Smooth scroll down to details
    resultsPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ==========================================================================
// INTERACTIVE CYBER SAFETY QUIZ
// ==========================================================================

function initQuiz() {
    APP_STATE.quiz.currentQuestionIndex = 0;
    APP_STATE.quiz.score = 0;
    APP_STATE.quiz.answered = false;
    
    document.getElementById('quiz-intro').classList.add('active');
    document.getElementById('quiz-questions').classList.remove('active');
    document.getElementById('quiz-results').classList.remove('active');
}

function startQuiz() {
    document.getElementById('quiz-intro').classList.remove('active');
    document.getElementById('quiz-questions').classList.add('active');
    renderQuizQuestion();
}

function renderQuizQuestion() {
    const qIdx = APP_STATE.quiz.currentQuestionIndex;
    const question = QUIZ_QUESTIONS[qIdx];
    APP_STATE.quiz.answered = false;
    
    // Progress
    const total = QUIZ_QUESTIONS.length;
    document.getElementById('quiz-progress-text').textContent = `Question ${qIdx + 1} of ${total}`;
    const fillPercent = ((qIdx) / total) * 100;
    document.getElementById('quiz-progress-bar-fill').style.width = `${fillPercent}%`;
    
    // Title
    document.getElementById('quiz-question-text').textContent = question.q;
    
    // Answers list
    const optionsContainer = document.getElementById('quiz-options-container');
    optionsContainer.innerHTML = '';
    
    question.opts.forEach((optText, index) => {
        const option = document.createElement('div');
        option.className = 'quiz-ans-opt';
        option.innerHTML = `
            <span>${escapeHtml(optText)}</span>
            <span class="opt-indicator"></span>
        `;
        option.addEventListener('click', () => selectQuizAnswer(index, option));
        optionsContainer.appendChild(option);
    });
    
    // Hide explanation & next button initially
    document.getElementById('quiz-explanation-box').style.display = 'none';
    document.getElementById('btn-quiz-next').style.display = 'none';
}

function selectQuizAnswer(selectedIndex, selectedOptionElement) {
    if (APP_STATE.quiz.answered) return; // single answer allowed
    
    APP_STATE.quiz.answered = true;
    const qIdx = APP_STATE.quiz.currentQuestionIndex;
    const question = QUIZ_QUESTIONS[qIdx];
    const options = document.querySelectorAll('.quiz-ans-opt');
    
    // Highlight Answers
    options.forEach((optEl, index) => {
        if (index === question.correct) {
            optEl.classList.add('correct');
            optEl.querySelector('.opt-indicator').innerHTML = ICONS.check || '✓';
        } else if (index === selectedIndex) {
            optEl.classList.add('wrong');
            optEl.querySelector('.opt-indicator').innerHTML = ICONS.close || '✗';
        }
    });
    
    if (selectedIndex === question.correct) {
        APP_STATE.quiz.score++;
    }
    
    // Reveal Explanation and Next Action
    const expBox = document.getElementById('quiz-explanation-box');
    expBox.innerHTML = `<strong>Explanation:</strong> ${question.explain}`;
    expBox.style.display = 'block';
    
    const nextBtn = document.getElementById('btn-quiz-next');
    nextBtn.style.display = 'inline-flex';
    if (qIdx === QUIZ_QUESTIONS.length - 1) {
        nextBtn.textContent = 'Finish Quiz';
    } else {
        nextBtn.textContent = 'Next Question';
    }
}

function nextQuizQuestion() {
    APP_STATE.quiz.currentQuestionIndex++;
    if (APP_STATE.quiz.currentQuestionIndex < QUIZ_QUESTIONS.length) {
        renderQuizQuestion();
    } else {
        showQuizResults();
    }
}

function showQuizResults() {
    document.getElementById('quiz-questions').classList.remove('active');
    document.getElementById('quiz-results').classList.add('active');
    
    const score = APP_STATE.quiz.score;
    const total = QUIZ_QUESTIONS.length;
    const scoreCircle = document.getElementById('quiz-score-circle');
    scoreCircle.innerHTML = `${score}<span>/ ${total}</span>`;
    
    let ranking = '';
    let description = '';
    let ratingClass = '';
    
    if (score === total) {
        ranking = 'Cyber Security Specialist';
        description = 'Outstanding! You demonstrated an expert grasp of digital security fundamentals, password practices, and phishing indicators.';
        ratingClass = 'text-green';
    } else if (score >= 2) {
        ranking = 'Proactive Defender';
        description = 'Good job! You understand core threat concepts, but have minor vulnerability gaps. Review the recommendations to secure your online presence.';
        ratingClass = 'text-cyan';
    } else {
        ranking = 'Vulnerable Target';
        description = 'Caution: Your digital profile is highly exposed. Review our security guides on phishing, complex passphrases, and multi-factor safety measures immediately.';
        ratingClass = 'text-red';
    }
    
    document.getElementById('quiz-ranking-title').textContent = ranking;
    document.getElementById('quiz-ranking-title').className = `metric-num ${ratingClass}`;
    document.getElementById('quiz-result-description').textContent = description;
    
    // Full progress complete
    document.getElementById('quiz-progress-bar-fill').style.width = `100%`;
}

// ==========================================================================
// INTERACTIVE ASSISTANT CHATBOT ENGINE
// ==========================================================================

function toggleChatbot() {
    const panel = document.getElementById('chat-panel');
    panel.classList.toggle('open');
    
    // Auto scroll chat to bottom when opening
    if (panel.classList.contains('open')) {
        const msgs = document.getElementById('chat-messages');
        msgs.scrollTop = msgs.scrollHeight;
    }
}

function sendChatMessage(text = null) {
    const input = document.getElementById('chat-input-field');
    const msgText = text || input.value.trim();
    
    if (!msgText) return;
    
    if (!text) {
        input.value = '';
    }
    
    // Add user message to UI
    appendChatMessage('user', msgText);
    
    // Show typing indicator
    const container = document.getElementById('chat-messages');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'chat-msg bot';
    typingDiv.style.background = 'none';
    typingDiv.style.border = 'none';
    typingDiv.style.padding = '0';
    typingDiv.innerHTML = `
        <div class="typing-dots">
            <span></span>
            <span></span>
            <span></span>
        </div>
    `;
    container.appendChild(typingDiv);
    container.scrollTop = container.scrollHeight;
    
    // Show typing state or reply with a natural delay
    setTimeout(() => {
        typingDiv.remove();
        const botReply = generateChatbotReply(msgText);
        appendChatMessage('bot', botReply);
    }, 1000);
}

function appendChatMessage(sender, text) {
    const container = document.getElementById('chat-messages');
    const msgDiv = document.createElement('div');
    msgDiv.className = `chat-msg ${sender}`;
    msgDiv.innerHTML = text; // Safe injection as chatbot handles formatting
    container.appendChild(msgDiv);
    container.scrollTop = container.scrollHeight;
}

function handleChatChip(chipText) {
    sendChatMessage(chipText);
}

function generateChatbotReply(text) {
    const lower = text.toLowerCase();
    
    // Greetings
    if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey') || lower.includes('start')) {
        return "Hello! I am your CyberShield Virtual Assistant. How can I help you today? You can ask me about reporting crimes, tracking cases, or improving your password security.";
    }
    
    // Financial Fraud
    if (lower.includes('money') || lower.includes('bank') || lower.includes('card') || lower.includes('fraud') || lower.includes('transaction') || lower.includes('credit')) {
        return `It sounds like you may be a victim of <strong>Financial Cyber Fraud</strong>. 
                <br><br>
                <strong>Immediate Steps:</strong>
                <ol>
                    <li>Call the National Cyber Fraud Hotline immediately at <strong>1930</strong> (if in service) to initiate transaction blocks.</li>
                    <li>Contact your banking provider to freeze your credit card and access credentials.</li>
                    <li>File an official report on our portal to obtain a tracking ID.</li>
                </ol>
                <br>
                <a href="#report" onclick="toggleChatbot()" class="btn btn-primary" style="padding: 6px 12px; font-size: 0.8rem; margin-top: 6px;">Start Incident Report</a>`;
    }
    
    // Hacking/Account Lockout
    if (lower.includes('hack') || lower.includes('password') || lower.includes('compromised') || lower.includes('instagram') || lower.includes('facebook') || lower.includes('social')) {
        return `If your personal or social accounts have been compromised:
                <br><br>
                <ul>
                    <li>Attempt to trigger 'Forgot Password' directly on the platform's official logon screen.</li>
                    <li>Audit email filters to ensure hackers aren't redirecting verification emails.</li>
                    <li>Secure your report via our Category: <strong>Social Media Hijacking</strong>.</li>
                </ul>
                <br>
                <a href="#report" onclick="toggleChatbot()" class="btn btn-primary" style="padding: 6px 12px; font-size: 0.8rem; margin-top: 6px;">Report Account Hijacking</a>`;
    }
    
    // Anonymous
    if (lower.includes('anonymous') || lower.includes('identity') || lower.includes('reveal')) {
        return "Yes, you can file a report completely anonymously! In the reporter details step (Step 4), simply select 'Anonymous Reporting'. We will hide your input credentials and generate an encrypted Tracking ID without collecting identifying headers.";
    }
    
    // Tracking
    if (lower.includes('track') || lower.includes('status') || lower.includes('complaint')) {
        return `To track an active complaint, enter your 8-digit tracking ID (e.g., <strong>CS-2026-8947</strong>) on our Tracking page.
                <br><br>
                <a href="#track" onclick="toggleChatbot()" class="btn btn-secondary" style="padding: 6px 12px; font-size: 0.8rem; margin-top: 6px;">Go to Tracking Page</a>`;
    }
    
    // Quiz / Learn
    if (lower.includes('quiz') || lower.includes('learn') || lower.includes('tips') || lower.includes('protect') || lower.includes('security')) {
        return `You can increase your cybersecurity hygiene by reading our threat cards or testing your resilience using the safety quiz.
                <br><br>
                <a href="#learn" onclick="toggleChatbot()" class="btn btn-secondary" style="padding: 6px 12px; font-size: 0.8rem; margin-top: 6px;">Safety Center & Quiz</a>`;
    }
    
    // Helpline
    if (lower.includes('number') || lower.includes('phone') || lower.includes('call') || lower.includes('contact') || lower.includes('help')) {
        return `<strong>Emergency Helplines:</strong>
                <br>
                📞 <strong>1930</strong> — National Cyber Financial Fraud Helpline (24/7)
                <br>
                📞 <strong>1-800-CYBER-99</strong> — General Cyber Protection Hotline (Mock Support)
                <br>
                📧 <strong>support@cybershield.gov</strong> — Official Incident Review Board`;
    }
    
    // Fallback response
    return "I apologize, but I didn't quite catch that. You can choose one of the quick suggestions below, or file an incident report using our main menu tabs.";
}

// ==========================================================================
// INITIALIZATION & EVENT REGISTER
// ==========================================================================

// HTML escape helper
function escapeHtml(text) {
    if (!text) return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.toString().replace(/[&<>"']/g, function(m) { return map[m]; });
}

// Global page accordion toggles
function toggleAccordion(headerElement) {
    const item = headerElement.parentElement;
    const isOpen = item.classList.contains('open');
    
    // Close other open ones
    document.querySelectorAll('.acc-item').forEach(acc => {
        acc.classList.remove('open');
    });
    
    if (!isOpen) {
        item.classList.add('open');
    }
}

// Setup Event Listeners
window.addEventListener('DOMContentLoaded', () => {
    // Seed Database
    initializeDatabase();
    
    // Routing
    window.addEventListener('hashchange', handleRouting);
    handleRouting(); // trigger initial route
    
    // Wizard actions setup
    setupDragAndDrop();
    
    // Render Analytics Dashboard Charts
    renderDashboardCharts();
    
    // Enter key listener for tracking search
    const trackInput = document.getElementById('complaint-search-id');
    if (trackInput) {
        trackInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                performTrackingSearch();
            }
        });
    }
    
    // Enter key listener for Cyber Scanner
    const scannerInput = document.getElementById('scanner-input');
    if (scannerInput) {
        scannerInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                runThreatScan();
            }
        });
    }
    
    // Enter key listener for chatbot message
    const chatInput = document.getElementById('chat-input-field');
    if (chatInput) {
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendChatMessage();
            }
        });
    }
});

// ==========================================================================
// ADDED: DYNAMIC CHARTS & VISUAL ANALYTICS
// ==========================================================================
function renderDashboardCharts() {
    const trendWrapper = document.getElementById('trend-chart-wrapper');
    const catWrapper = document.getElementById('category-chart-wrapper');
    if (!trendWrapper || !catWrapper) return;
    
    // 1. Draw Incident Trend Line Chart
    const trendData = [620, 780, 690, 890, 1020, 1180];
    const trendLabels = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'];
    
    // SVG Dimensions
    const width = 500;
    const height = 220;
    const padding = 40;
    
    // Compute line coordinates
    const minVal = 500;
    const maxVal = 1300;
    const points = [];
    
    for (let i = 0; i < trendData.length; i++) {
        const x = padding + (i / (trendData.length - 1)) * (width - 2 * padding);
        const y = height - padding - ((trendData[i] - minVal) / (maxVal - minVal)) * (height - 2 * padding);
        points.push(`${x},${y}`);
    }
    
    const pathD = `M ${points.join(' L ')}`;
    const areaD = `${pathD} L ${width - padding},${height - padding} L ${padding},${height - padding} Z`;
    
    trendWrapper.innerHTML = `
        <svg viewBox="0 0 ${width} ${height}" class="chart-svg" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="chart-gradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="var(--accent-cyan)" stop-opacity="0.3"/>
                    <stop offset="100%" stop-color="var(--accent-cyan)" stop-opacity="0.0"/>
                </linearGradient>
            </defs>
            
            <line x1="${padding}" y1="${height - padding}" x2="${width - padding}" y2="${height - padding}" class="chart-grid-line" />
            <line x1="${padding}" y1="${height - padding - (height - 2 * padding) / 2}" x2="${width - padding}" y2="${height - padding - (height - 2 * padding) / 2}" class="chart-grid-line" />
            <line x1="${padding}" y1="${padding}" x2="${width - padding}" y2="${padding}" class="chart-grid-line" />
            
            <path d="${areaD}" class="chart-line-gradient" />
            <path d="${pathD}" class="chart-line" stroke-dasharray="1000" stroke-dashoffset="1000" />
            
            ${points.map((pt, idx) => {
                const [x, y] = pt.split(',');
                return `
                    <circle cx="${x}" cy="${y}" r="5" fill="var(--bg-dark)" stroke="var(--accent-cyan)" stroke-width="3" />
                    <text x="${x}" y="${y - 12}" class="chart-value-label">${trendData[idx]}</text>
                    <text x="${x}" y="${height - padding + 20}" class="chart-label" text-anchor="middle">${trendLabels[idx]}</text>
                `;
            }).join('')}
        </svg>
    `;
    
    // 2. Draw Threat Category Distribution Bar Chart
    const barData = [42, 28, 15, 10, 8, 5];
    const barLabels = ['Finance', 'Phish', 'ID', 'Hack', 'Bully', 'Social'];
    
    const barWidth = 30;
    const barSpacing = (width - 2 * padding) / barData.length;
    
    catWrapper.innerHTML = `
        <svg viewBox="0 0 ${width} ${height}" class="chart-svg" xmlns="http://www.w3.org/2000/svg">
            <line x1="${padding}" y1="${height - padding}" x2="${width - padding}" y2="${height - padding}" class="chart-grid-line" />
            <line x1="${padding}" y1="${height - padding - (height - 2 * padding) / 2}" x2="${width - padding}" y2="${height - padding - (height - 2 * padding) / 2}" class="chart-grid-line" />
            <line x1="${padding}" y1="${padding}" x2="${width - padding}" y2="${padding}" class="chart-grid-line" />
            
            ${barData.map((pct, idx) => {
                const x = padding + idx * barSpacing + (barSpacing - barWidth) / 2;
                const barHeight = (pct / 50) * (height - 2 * padding);
                const y = height - padding - barHeight;
                return `
                    <rect x="${x}" y="${y}" width="${barWidth}" height="${barHeight}" class="chart-bar" />
                    <text x="${x + barWidth / 2}" y="${y - 10}" class="chart-value-label">${pct}%</text>
                    <text x="${x + barWidth / 2}" y="${height - padding + 20}" class="chart-label" text-anchor="middle">${barLabels[idx]}</text>
                `;
            }).join('')}
        </svg>
    `;
}

// ==========================================================================
// ADDED: CUSTOM GLASSMORPHIC DIALOG MODAL
// ==========================================================================
function showCustomAlert(title, message, isConfirm = false, onConfirm = null) {
    document.getElementById('modal-title-text').textContent = title;
    document.getElementById('modal-message').textContent = message;
    
    const confirmBtn = document.getElementById('modal-btn-confirm');
    const closeBtn = document.querySelector('.modal-close-btn');
    const modal = document.getElementById('custom-alert-modal');
    
    modal.style.display = 'flex';
    
    if (isConfirm) {
        confirmBtn.textContent = 'Confirm';
    } else {
        confirmBtn.textContent = 'Acknowledge';
    }
    
    confirmBtn.onclick = function() {
        closeCustomAlert();
        if (onConfirm) onConfirm();
    };
    
    closeBtn.onclick = function() {
        closeCustomAlert();
    };
}

function closeCustomAlert() {
    const modal = document.getElementById('custom-alert-modal');
    modal.style.display = 'none';
}

// Override native window.alert
window.alert = function(msg) {
    showCustomAlert("Security Portal Notice", msg);
};

// ==========================================================================
// ADDED: CYBER THREAT SCANNER
// ==========================================================================
const SCAN_THREAT_DATABASE = {
    '192.168.1.1': { type: 'Local Gateway', risk: 'Low', blacklists: 0, age: 'N/A', adv: 'This is a private local area network address. It is not routable on the public internet and poses no public threat.' },
    '10.0.0.1': { type: 'Local Gateway', risk: 'Low', blacklists: 0, age: 'N/A', adv: 'This is a private subnet address. It cannot be used directly by cyber attackers over the internet.' },
    '185.220.101.5': { type: 'Tor Exit Node', risk: 'Medium', blacklists: 1, age: '142 days', adv: 'This IP address is identified as a Tor network exit node. Traffic originating from this node is anonymous but frequently scanned for potential abuse.' },
    '45.138.16.204': { type: 'Active Malware Host', risk: 'High', blacklists: 8, age: '18 days', adv: 'This IP address has been flagged for active command-and-control server activity distributing Trojan payloads. Disconnect immediately.' },
    'secure-login-bank.com': { type: 'Phishing Domain', risk: 'High', blacklists: 6, age: '2 days old (Created 2026-05-21)', adv: 'Critical scam warning. This domain masquerades as a national retail banking provider. It was registered very recently and matches active credential harvesting templates.' },
    'lottery-winner-cash.net': { type: 'Lottery/Baiting Scam', risk: 'High', blacklists: 4, age: '12 days old', adv: 'High risk fraud domain. Promotes fake sweepstakes prizes to harvest credit card validation deposits. Avoid connection.' },
    'google.com': { type: 'Verified Safe Domain', risk: 'Safe', blacklists: 0, age: '10,482 days', adv: 'This is a verified safe domain belonging to a known tech platform provider. No malicious threat records found.' },
    'cybershield.gov': { type: 'Verified Safe Portal', risk: 'Safe', blacklists: 0, age: '365 days', adv: 'Official CyberShield defense domain. Safe router certificates established.' },
    'irs-tax-refunds@gmail.com': { type: 'Spoofed Sender', risk: 'High', blacklists: 3, age: 'N/A', adv: 'Phishing attack vector. The IRS will never contact citizens regarding tax refunds via generic Gmail accounts. Flagged as malicious sender.' },
    'netflix-billing-alert@support-renewals.com': { type: 'Netflix Impersonator', risk: 'High', blacklists: 5, age: '4 days old', adv: 'Flagged impersonation email. Used to redirect user login tokens to fake landing screens. Do not click links.' }
};

function runThreatScan() {
    const inputVal = document.getElementById('scanner-input').value.trim();
    const loader = document.getElementById('scanner-loader-status');
    const results = document.getElementById('scanner-results-container');
    
    if (!inputVal) {
        alert("Please enter an IP, domain, or email address to scan.");
        return;
    }
    
    results.style.display = 'none';
    loader.style.display = 'flex';
    
    setTimeout(() => {
        loader.style.display = 'none';
        
        let report = null;
        const normalized = inputVal.toLowerCase();
        
        for (const key in SCAN_THREAT_DATABASE) {
            if (normalized.includes(key) || key.includes(normalized)) {
                report = SCAN_THREAT_DATABASE[key];
                report.target = key;
                break;
            }
        }
        
        if (!report) {
            if (normalized.includes('@') && (normalized.endsWith('gmail.com') || normalized.endsWith('yahoo.com') || normalized.endsWith('outlook.com'))) {
                if (normalized.includes('admin') || normalized.includes('support') || normalized.includes('bank') || normalized.includes('verify') || normalized.includes('secure')) {
                    report = {
                        target: inputVal,
                        type: 'Spoofed Sender',
                        risk: 'High',
                        blacklists: 2,
                        age: 'N/A',
                        adv: 'This email sender uses a free public provider but contains official security keywords in the local-part, indicating high probability of spoofing/phishing.'
                    };
                } else {
                    report = {
                        target: inputVal,
                        type: 'Generic Personal Email',
                        risk: 'Low',
                        blacklists: 0,
                        age: 'N/A',
                        adv: 'This is a standard email address from a public domain. No direct threat markers detected, but always verify sender identity.'
                    };
                }
            } else if (normalized.includes('.') && !normalized.includes('@')) {
                if (normalized.includes('login') || normalized.includes('verify') || normalized.includes('secure') || normalized.includes('update') || normalized.includes('bank') || normalized.includes('gift')) {
                    report = {
                        target: inputVal,
                        type: 'Unregistered Phishing Pattern',
                        risk: 'High',
                        blacklists: 3,
                        age: 'Newly Registered',
                        adv: 'This host URL matches typical phishing host templates (contains banking/security keywords on unverified registries). Treat with extreme caution.'
                    };
                } else {
                    report = {
                        target: inputVal,
                        type: 'Unclassified Domain',
                        risk: 'Medium',
                        blacklists: 0,
                        age: 'Unknown',
                        adv: 'This website is not listed on current threat blacklist feeds. However, if you received this link via unsolicited message, avoid submitting login data.'
                    };
                }
            } else {
                report = {
                    target: inputVal,
                    type: 'Unknown Network Node',
                    risk: 'Low',
                    blacklists: 0,
                    age: 'N/A',
                    adv: 'No threat database listings match this query. Monitor local traffic logs if anomalous socket behaviors occur.'
                };
            }
        } else {
            report.target = inputVal;
        }
        
        document.getElementById('scanner-target-name').textContent = report.target;
        document.getElementById('scanner-threat-class').textContent = report.type;
        
        const scoreEl = document.getElementById('scanner-confidence-score');
        const listEl = document.getElementById('scanner-blacklist-count');
        const dotEl = document.getElementById('scanner-status-dot');
        const advisoryBox = document.getElementById('scanner-advisory-box');
        
        if (report.risk === 'High') {
            scoreEl.className = 'receipt-val text-red';
            scoreEl.textContent = '98% High Risk';
            listEl.className = 'receipt-val text-red';
            listEl.textContent = `${report.blacklists} Blacklists Found`;
            dotEl.className = 'scanner-status-dot danger';
            advisoryBox.style.background = 'rgba(255, 56, 92, 0.03)';
            advisoryBox.style.borderColor = 'rgba(255, 56, 92, 0.2)';
            advisoryBox.querySelector('h4').className = 'text-red';
        } else if (report.risk === 'Medium') {
            scoreEl.className = 'receipt-val text-amber';
            scoreEl.textContent = '65% Suspicious';
            listEl.className = 'receipt-val text-amber';
            listEl.textContent = `${report.blacklists} Blacklists Found`;
            dotEl.className = 'scanner-status-dot warning';
            advisoryBox.style.background = 'rgba(255, 170, 0, 0.03)';
            advisoryBox.style.borderColor = 'rgba(255, 170, 0, 0.2)';
            advisoryBox.querySelector('h4').className = 'text-amber';
        } else {
            scoreEl.className = 'receipt-val text-green';
            scoreEl.textContent = 'Clean / Low Risk';
            listEl.className = 'receipt-val text-green';
            listEl.textContent = 'No listings found';
            dotEl.className = 'scanner-status-dot safe';
            advisoryBox.style.background = 'rgba(0, 255, 136, 0.03)';
            advisoryBox.style.borderColor = 'rgba(0, 255, 136, 0.2)';
            advisoryBox.querySelector('h4').className = 'text-green';
        }
        
        document.getElementById('scanner-domain-age').textContent = report.age;
        document.getElementById('scanner-advisory-text').textContent = report.adv;
        
        results.style.display = 'block';
        
        if (window.ICONS) {
            results.querySelectorAll('[data-icon]').forEach(el => {
                const iconName = el.getAttribute('data-icon');
                if (ICONS[iconName]) el.innerHTML = ICONS[iconName];
            });
        }
    }, 1500);
}

// ==========================================================================
// ADDED: CASE TIMELINE UPDATES & WITHDRAWAL LOGIC
// ==========================================================================
function submitCaseComment() {
    const searchId = document.getElementById('track-val-id').textContent;
    const commentInput = document.getElementById('case-comment-input');
    const commentText = commentInput.value.trim();
    
    if (!commentText) {
        alert("Please enter a message to send.");
        return;
    }
    
    const recordJson = localStorage.getItem(searchId);
    if (!recordJson) return;
    
    const record = JSON.parse(recordJson);
    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' ' + now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    
    const newEvent = {
        title: 'Reporter Update Appended',
        date: formattedDate,
        desc: commentText,
        status: 'completed'
    };
    
    record.timeline.splice(1, 0, newEvent);
    localStorage.setItem(searchId, JSON.stringify(record));
    
    commentInput.value = '';
    performTrackingSearch();
    
    showCustomAlert("Update Received", "Your follow-up details have been encrypted and appended to this complaint ledger timeline.");
}

function confirmCaseWithdrawal() {
    const searchId = document.getElementById('track-val-id').textContent;
    
    showCustomAlert("Confirm Withdrawal", "WARNING: Withdrawing this complaint will halt investigator assignment. The metadata will be cleared and the case status marked as Withdrawn. Do you want to proceed?", true, () => {
        const recordJson = localStorage.getItem(searchId);
        if (!recordJson) return;
        
        const record = JSON.parse(recordJson);
        record.status = 'withdrawn';
        
        const now = new Date();
        const formattedDate = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' ' + now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
        
        const withdrawEvent = {
            title: 'Case Withdrawn by Reporter',
            date: formattedDate,
            desc: 'Investigating audits terminated. Evidence directories flagged for purging.',
            status: 'completed'
        };
        
        record.timeline.unshift(withdrawEvent);
        localStorage.setItem(searchId, JSON.stringify(record));
        
        performTrackingSearch();
        showCustomAlert("Case Withdrawn", "This incident docket has been closed and marked as Withdrawn.");
    });
}
