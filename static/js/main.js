const apiUrl = '/api/data';

async function fetchData() {
  const response = await fetch(apiUrl);
  return response.json();
}

function renderDashboard(data) {
  const careerContainer = document.querySelector('#career-paths .card-grid');
  const stats = data.analytics || {};
  if (careerContainer) {
    careerContainer.innerHTML = data.career_paths.map(path => `
      <div class="card">
        <h3>${path.name}</h3>
        <p>${path.description}</p>
        <p><strong>Skills:</strong> ${path.skills.join(', ')}</p>
      </div>
    `).join('');
  }
  document.getElementById('goals-completed').textContent = stats.goals_completed || 0;
  document.getElementById('hours-studied').textContent = stats.hours_studied || 0;
  document.getElementById('projects-completed').textContent = stats.projects_completed || 0;
}

const accentClasses = ['accent-teal', 'accent-pink', 'accent-purple', 'accent-amber'];

function getAccentClass(index) {
  return accentClasses[index % accentClasses.length];
}

function renderRoadmap(data) {
  const roadmapGrid = document.getElementById('roadmap-items');
  if (!roadmapGrid) return;
  if (!data.roadmap || !data.roadmap.length) {
    roadmapGrid.innerHTML = '<div class="card accent-teal"><p>This roadmap will guide you through foundational learning, practical projects, and interview preparation.</p></div>';
    return;
  }
  roadmapGrid.innerHTML = data.roadmap.map((step, index) => `
    <div class="card ${getAccentClass(index)}">
      <h3>${step.title}</h3>
      <ul>${step.items.map(item => `<li>${item}</li>`).join('')}</ul>
    </div>
  `).join('');
}

function renderProjects(data) {
  const projectList = document.getElementById('project-list');
  if (!projectList) return;
  if (!data.projects || !data.projects.length) {
    projectList.innerHTML = '<div class="card accent-purple"><p>Recommended projects will appear here once you set your career path and fill out your roadmap details.</p></div>';
    return;
  }
  projectList.innerHTML = data.projects.map((project, index) => `
    <div class="card ${getAccentClass(index)}">
      <h3>${project.title}</h3>
      <p>${project.description}</p>
    </div>
  `).join('');
}

function renderTracker(data) {
  const trackerGrid = document.getElementById('tracker-grid');
  if (!trackerGrid) return;
  if (!data.tracker?.technologies?.length) {
    trackerGrid.innerHTML = '<div class="card accent-green"><p>Your progress tracker will display your current learning status and help you focus on the skills that need more practice.</p></div>';
    return;
  }
  trackerGrid.innerHTML = data.tracker.technologies.map((item, index) => `
    <div class="card ${getAccentClass(index)}">
      <h3>${item.name}</h3>
      <progress value="${item.progress}" max="100"></progress>
      <p>${item.progress}% complete</p>
    </div>
  `).join('');
}

function renderResume(data) {
  const resumeCard = document.getElementById('resume-card');
  if (!resumeCard) return;
  resumeCard.innerHTML = `
    <div class="card accent-teal">
      <h2>Headline</h2>
      <p>${data.resume.headline}</p>
    </div>
    ${data.resume.sections.map((section, index) => `
      <div class="card ${getAccentClass(index)}">
        <h2>${section.title}</h2>
        <p>${section.content}</p>
      </div>
    `).join('')}
  `;
}

function populateResumeForm(data) {
  const headline = document.getElementById('headline');
  const education = document.getElementById('education');
  const skills = document.getElementById('skills');
  const experience = document.getElementById('experience');

  if (!headline || !education || !skills || !experience) return;

  headline.value = data.resume.headline || '';
  education.value = data.resume.sections.find(section => section.title === 'Education')?.content || '';
  skills.value = data.resume.sections.find(section => section.title === 'Skills')?.content || '';
  experience.value = data.resume.sections.find(section => section.title === 'Experience')?.content || data.resume.sections.find(section => section.title === 'Projects')?.content || '';

  updateResumePreview();
}

function updateResumePreview() {
  const preview = document.getElementById('preview-content');
  if (!preview) return;

  const headline = document.getElementById('headline')?.value || '';
  const education = document.getElementById('education')?.value || '';
  const skills = document.getElementById('skills')?.value || '';
  const experience = document.getElementById('experience')?.value || '';

  preview.innerHTML = `
    <h3>${headline || 'Your professional headline will appear here'}</h3>
    <strong>Education</strong>
    <p>${education || 'Enter your education details to preview them here.'}</p>
    <strong>Skills</strong>
    <p>${skills || 'Add your skills separated by commas.'}</p>
    <strong>Experience / Projects</strong>
    <p>${experience || 'Summarize your experience or project highlights.'}</p>
  `;
}

async function submitResume(data) {
  const response = await fetch('/api/submit_resume', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return response.json();
}

function showResumeMessage(message, success = true) {
  const messageBox = document.getElementById('resume-message');
  if (!messageBox) return;
  messageBox.textContent = message;
  messageBox.classList.toggle('show', true);
  messageBox.style.color = success ? '#065f46' : '#b91c1c';
  messageBox.style.background = success ? '#ecfdf5' : '#fef2f2';
  messageBox.style.borderColor = success ? '#d1fae5' : '#fecaca';
}

function bindResumeForm() {
  const form = document.getElementById('resume-form');
  if (!form) return;

  const inputs = form.querySelectorAll('textarea, input');
  inputs.forEach(input => {
    input.addEventListener('input', updateResumePreview);
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();

    const payload = {
      resume: {
        headline: document.getElementById('headline').value.trim(),
        sections: [
          { title: 'Education', content: document.getElementById('education').value.trim() },
          { title: 'Skills', content: document.getElementById('skills').value.trim() },
          { title: 'Experience', content: document.getElementById('experience').value.trim() }
        ]
      }
    };

    try {
      const result = await submitResume(payload);
      if (result.status === 'success') {
        showResumeMessage('Resume saved successfully.');
      } else {
        showResumeMessage(result.message || 'Could not save resume.', false);
      }
    } catch (error) {
      console.error(error);
      showResumeMessage('An error occurred while saving the resume.', false);
    }
  });
}

function renderAnalytics(data) {
  document.getElementById('analytics-goals').textContent = data.analytics.goals_completed || 0;
  document.getElementById('analytics-hours').textContent = data.analytics.hours_studied || 0;
  document.getElementById('analytics-projects').textContent = data.analytics.projects_completed || 0;
}

function renderAchievements(data) {
  const achievementsList = document.getElementById('achievements-list');
  if (!achievementsList) return;
  achievementsList.innerHTML = data.achievements.map(achievement => `
    <div class="achievement">
      <h3>${achievement.title}</h3>
      <p>${achievement.description}</p>
    </div>
  `).join('');
}

async function initPage() {
  try {
    const data = await fetchData();
    renderDashboard(data);
    renderRoadmap(data);
    renderProjects(data);
    renderTracker(data);
    renderResume(data);
    renderAnalytics(data);
    renderAchievements(data);
    populateResumeForm(data);
    bindResumeForm();
  } catch (error) {
    console.error('Failed to load data:', error);
  }
}

initPage();
