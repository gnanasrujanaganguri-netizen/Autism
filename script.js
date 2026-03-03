/**
 * NeuroBloom Core Logic
 */

const NeuroBloom = {
  // Current State
  state: {
    user: JSON.parse(localStorage.getItem('nb_user')) || null,
    profiles: JSON.parse(localStorage.getItem('nb_profiles')) || [],
    screenings: JSON.parse(localStorage.getItem('nb_screenings')) || []
  },

  // Initialization
  init() {
    console.log('NeuroBloom Initialized');
    this.ui.updateWelcome();
  },

  // Auth System
  auth: {
    login(email, password) {
      if (!email || !password) return { success: false, message: 'Please fill all fields' };
      const user = { email, name: email.split('@')[0], role: 'parent' };
      NeuroBloom.state.user = user;
      localStorage.setItem('nb_user', JSON.stringify(user));
      return { success: true };
    },

    logout() {
      NeuroBloom.state.user = null;
      localStorage.removeItem('nb_user');
      window.location.href = 'index.html';
    },

    isLoggedIn() {
      return !!NeuroBloom.state.user;
    }
  },

  // Data Management
  data: {
    saveProfile(profileData) {
      NeuroBloom.state.profiles.push(profileData);
      localStorage.setItem('nb_profiles', JSON.stringify(NeuroBloom.state.profiles));
      NeuroBloom.ui.toast('Profile created successfully!', 'success');
      return { success: true };
    },

    updateProfile(id, updatedData) {
      const index = NeuroBloom.state.profiles.findIndex(p => p.id == id);
      if (index !== -1) {
        NeuroBloom.state.profiles[index] = { ...NeuroBloom.state.profiles[index], ...updatedData };
        localStorage.setItem('nb_profiles', JSON.stringify(NeuroBloom.state.profiles));
        NeuroBloom.ui.toast('Profile updated!', 'success');
        return { success: true };
      }
      return { success: false };
    },

    deleteProfile(id) {
      NeuroBloom.state.profiles = NeuroBloom.state.profiles.filter(p => p.id != id);
      localStorage.setItem('nb_profiles', JSON.stringify(NeuroBloom.state.profiles));
      NeuroBloom.ui.toast('Profile removed', 'info');
      return { success: true };
    },

    getProfiles() {
      return NeuroBloom.state.profiles;
    },

    saveScreening(screeningData) {
      NeuroBloom.state.screenings.push(screeningData);
      localStorage.setItem('nb_screenings', JSON.stringify(NeuroBloom.state.screenings));
      NeuroBloom.ui.toast('Screening completed!', 'success');
    }
  },

  // UI Utilities
  ui: {
    updateWelcome() {
      const welcomeEl = document.getElementById('welcome-name');
      if (welcomeEl && NeuroBloom.state.user) {
        welcomeEl.textContent = NeuroBloom.state.user.name;
      }
    },

    toast(message, type = 'info') {
      let container = document.querySelector('.toast-container');
      if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
      }

      const toast = document.createElement('div');
      toast.className = `toast toast-${type} glass animate-fade-in`;

      const icons = {
        success: '✨',
        error: '⚠️',
        info: 'ℹ️'
      };

      toast.innerHTML = `
                <span style="font-size: 1.25rem;">${icons[type] || 'ℹ️'}</span>
                <span style="font-weight: 600; font-size: 0.9375rem; color: #1e1b4b;">${message}</span>
            `;

      container.appendChild(toast);
      setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(50px)';
        setTimeout(() => toast.remove(), 500);
      }, 4000);
    }
  }
};

// Screening Logic
const ScreeningTool = {
  currentStep: 0,
  steps: [
    { q: "Does your child often avoid eye contact?", category: "Social" },
    { q: "Does your child show intense interest in specific topics?", category: "Interests" },
    { q: "Does your child react strongly to sensory inputs (lights, sounds)?", category: "Sensory" },
    { q: "Does your child prefer to play alone?", category: "Social" }
  ],
  results: [],

  start() {
    this.currentStep = 0;
    this.results = [];
    this.showStep();
  },

  answer(val) {
    this.results.push(val);
    this.currentStep++;
    if (this.currentStep < this.steps.length) {
      this.showStep();
    } else {
      this.finish();
    }
  },

  showStep() {
    const container = document.getElementById('screening-content');
    if (!container) return;

    const step = this.steps[this.currentStep];
    const progress = ((this.currentStep) / this.steps.length) * 100;

    container.innerHTML = `
            <div class="progress-bar-container">
                <div class="progress-bar-fill" style="width: ${progress}%"></div>
            </div>
            <div class="animate-fade-in">
                <p style="color: var(--primary); font-weight: 600; margin-bottom: 0.5rem;">Step ${this.currentStep + 1} of ${this.steps.length}</p>
                <h3 style="margin-bottom: 2rem; font-size: 1.5rem;">${step.q}</h3>
                <div class="grid" style="grid-template-columns: 1fr 1fr; gap: 1rem;">
                    <button class="btn btn-outline" onclick="ScreeningTool.answer(1)">Yes, Frequently</button>
                    <button class="btn btn-outline" onclick="ScreeningTool.answer(0.5)">Sometimes</button>
                    <button class="btn btn-outline" onclick="ScreeningTool.answer(0)">Rarely/Never</button>
                    <button class="btn btn-outline" onclick="ScreeningTool.answer(0.2)">Not Sure</button>
                </div>
            </div>
        `;
  },

  finish() {
    const score = this.results.reduce((a, b) => a + b, 0);
    const container = document.getElementById('screening-content');
    const maxScore = this.steps.length;

    container.innerHTML = `
            <div class="animate-fade-in" style="text-align: center; padding: 2rem;">
                <div style="font-size: 4rem; margin-bottom: 1rem;">🎯</div>
                <h3 style="margin-bottom: 1rem;">Assessment Complete</h3>
                <p style="color: var(--text-muted); margin-bottom: 2rem;">Based on your responses, we've generated a preliminary report for your child.</p>
                <div class="card" style="background: var(--bg-main); margin-bottom: 2rem;">
                    <p style="font-weight: 600;">Indicator Score: ${(score / maxScore * 100).toFixed(0)}%</p>
                </div>
                <button class="btn btn-primary" onclick="typeof switchTab === 'function' ? switchTab('overview') : location.reload()">Return to Dashboard</button>
            </div>
        `;

    NeuroBloom.data.saveScreening({
      score: score,
      maxScore: maxScore,
      date: new Date().toISOString(),
      id: Date.now()
    });
  }
};

// Auto-init
document.addEventListener('DOMContentLoaded', () => NeuroBloom.init());
