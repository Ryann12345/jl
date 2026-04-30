/**
 * 顶部导航栏组件
 * 负责显示项目状态、用户信息和操作按钮
 */

const Header = {
    /**
     * 组件状态
     */
    state: {
        currentProject: '2024春季招聘',
        aiServiceStatus: 'ready',
        projects: ['2024春季招聘', '社会招聘', '校园招聘', '高端人才招聘'],
        settingsModalOpen: false,
        userMenuOpen: false,
        settings: {
            skillWeight: 40,
            experienceWeight: 35,
            educationWeight: 25,
            positionTypeDetection: true,
            strictMode: false
        }
    },

    /**
     * 初始化组件
     */
    init() {
        this.render();
        this.bindEvents();
        this.initModals();
    },

    /**
     * 渲染组件
     */
    render() {
        const template = document.getElementById('header-template');
        if (!template) {
            console.error('Header template not found');
            return;
        }

        const headerComponent = document.getElementById('header-component');
        if (!headerComponent) {
            console.error('Header component container not found');
            return;
        }

        const content = template.content.cloneNode(true);
        headerComponent.innerHTML = '';
        headerComponent.appendChild(content);
    },

    /**
     * 初始化弹窗
     */
    initModals() {
        const modalsContainer = document.getElementById('modals-container');
        if (!modalsContainer) return;

        const settingsTemplate = document.getElementById('settings-modal-template');
        if (settingsTemplate) {
            const settingsContent = settingsTemplate.content.cloneNode(true);
            modalsContainer.appendChild(settingsContent);
        }

        const userMenuTemplate = document.getElementById('user-menu-template');
        if (userMenuTemplate) {
            const userMenuContent = userMenuTemplate.content.cloneNode(true);
            modalsContainer.appendChild(userMenuContent);
        }
    },

    /**
     * 绑定事件
     */
    bindEvents() {
        const projectSelector = document.getElementById('project-selector');
        if (projectSelector) {
            projectSelector.addEventListener('change', (e) => {
                this.handleProjectChange(e.target.value);
            });
        }

        const settingsBtn = document.getElementById('settings-btn');
        if (settingsBtn) {
            settingsBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleSettingsModal();
            });
        }

        const userMenuBtn = document.getElementById('user-menu-btn');
        if (userMenuBtn) {
            userMenuBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleUserMenu();
            });
        }

        document.addEventListener('click', (e) => {
            const settingsModal = document.getElementById('settings-modal');
            const userMenu = document.getElementById('user-menu');
            
            if (settingsModal && !settingsModal.contains(e.target) && 
                !e.target.closest('#settings-btn') && !e.target.closest('#settings-menu-container')) {
                if (this.state.settingsModalOpen) {
                    this.closeSettingsModal();
                }
            }
            
            if (userMenu && !userMenu.contains(e.target) && 
                !e.target.closest('#user-menu-btn') && !e.target.closest('#user-menu-container')) {
                if (this.state.userMenuOpen) {
                    this.closeUserMenu();
                }
            }
        });
    },

    /**
     * 处理项目切换
     */
    handleProjectChange(project) {
        this.state.currentProject = project;
        Helpers.showToast(`已切换到项目：${project}`, 'info');
    },

    /**
     * 切换设置弹窗
     */
    toggleSettingsModal() {
        if (this.state.settingsModalOpen) {
            this.closeSettingsModal();
        } else {
            this.openSettingsModal();
        }
    },

    /**
     * 打开设置弹窗
     */
    openSettingsModal() {
        this.closeUserMenu();
        this.state.settingsModalOpen = true;
        
        const modal = document.getElementById('settings-modal');
        if (modal) {
            modal.classList.remove('hidden');
            this.loadSettings();
        }
    },

    /**
     * 关闭设置弹窗
     */
    closeSettingsModal() {
        this.state.settingsModalOpen = false;
        
        const modal = document.getElementById('settings-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    },

    /**
     * 加载设置
     */
    loadSettings() {
        const skillWeight = document.getElementById('skill-weight');
        const experienceWeight = document.getElementById('experience-weight');
        const educationWeight = document.getElementById('education-weight');
        const positionTypeDetection = document.getElementById('position-type-detection');
        const strictMode = document.getElementById('strict-mode');

        if (skillWeight) skillWeight.value = this.state.settings.skillWeight;
        if (experienceWeight) experienceWeight.value = this.state.settings.experienceWeight;
        if (educationWeight) educationWeight.value = this.state.settings.educationWeight;
        if (positionTypeDetection) positionTypeDetection.checked = this.state.settings.positionTypeDetection;
        if (strictMode) strictMode.checked = this.state.settings.strictMode;
    },

    /**
     * 保存设置
     */
    saveSettings() {
        const skillWeight = document.getElementById('skill-weight');
        const experienceWeight = document.getElementById('experience-weight');
        const educationWeight = document.getElementById('education-weight');
        const positionTypeDetection = document.getElementById('position-type-detection');
        const strictMode = document.getElementById('strict-mode');

        const newSkillWeight = skillWeight ? parseInt(skillWeight.value) : 40;
        const newExpWeight = experienceWeight ? parseInt(experienceWeight.value) : 35;
        const newEduWeight = educationWeight ? parseInt(educationWeight.value) : 25;

        const total = newSkillWeight + newExpWeight + newEduWeight;
        if (total !== 100) {
            Helpers.showToast('权重之和必须等于100%', 'error');
            return;
        }

        this.state.settings.skillWeight = newSkillWeight;
        this.state.settings.experienceWeight = newExpWeight;
        this.state.settings.educationWeight = newEduWeight;
        this.state.settings.positionTypeDetection = positionTypeDetection ? positionTypeDetection.checked : true;
        this.state.settings.strictMode = strictMode ? strictMode.checked : false;

        if (typeof AIService !== 'undefined') {
            AIService.updateWeights({
                skill: newSkillWeight / 100,
                experience: newExpWeight / 100,
                education: newEduWeight / 100
            });
            AIService.updateSettings({
                positionTypeDetection: this.state.settings.positionTypeDetection,
                strictMode: this.state.settings.strictMode
            });
        }

        Helpers.storage.set('analysisSettings', this.state.settings);
        Helpers.showToast('设置已保存', 'success');
        this.closeSettingsModal();
    },

    /**
     * 切换用户菜单
     */
    toggleUserMenu() {
        if (this.state.userMenuOpen) {
            this.closeUserMenu();
        } else {
            this.openUserMenu();
        }
    },

    /**
     * 打开用户菜单
     */
    openUserMenu() {
        this.closeSettingsModal();
        this.state.userMenuOpen = true;
        
        const userMenuContainer = document.getElementById('user-menu-container');
        const existingUserMenu = document.getElementById('user-menu');
        
        if (userMenuContainer && existingUserMenu) {
            userMenuContainer.appendChild(existingUserMenu);
            existingUserMenu.classList.remove('hidden');
        }
    },

    /**
     * 关闭用户菜单
     */
    closeUserMenu() {
        this.state.userMenuOpen = false;
        
        const userMenu = document.getElementById('user-menu');
        if (userMenu) {
            userMenu.classList.add('hidden');
            const modalsContainer = document.getElementById('modals-container');
            if (modalsContainer && userMenu.parentNode !== modalsContainer) {
                modalsContainer.appendChild(userMenu);
            }
        }
    },

    /**
     * 显示历史记录页面
     */
    showHistoryPage() {
        this.closeUserMenu();
        if (typeof MainController !== 'undefined' && MainController.showAllHistory) {
            MainController.showAllHistory();
        } else {
            Helpers.showToast('历史记录功能开发中', 'info');
        }
    },

    /**
     * 显示个人设置
     */
    showProfileSettings() {
        this.closeUserMenu();
        this.openSettingsModal();
    },

    /**
     * 导出所有历史记录
     */
    exportAllHistory() {
        if (typeof MainController !== 'undefined' && MainController.exportAllHistory) {
            MainController.exportAllHistory();
        } else {
            const history = Helpers.storage.get('analysisHistory', []);
            const dataStr = JSON.stringify(history, null, 2);
            const blob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `history_${new Date().toISOString().slice(0, 10)}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            Helpers.showToast('历史记录已导出', 'success');
        }
        this.closeSettingsModal();
    },

    /**
     * 清空所有历史记录
     */
    clearAllHistory() {
        if (confirm('确定要清空所有历史记录吗？此操作不可恢复。')) {
            Helpers.storage.remove('analysisHistory');
            if (typeof MainController !== 'undefined' && MainController.state) {
                MainController.state.historyRecords = [];
            }
            Helpers.showToast('历史记录已清空', 'success');
        }
        this.closeSettingsModal();
    },

    /**
     * 更新AI服务状态
     */
    updateAIServiceStatus(status, message) {
        this.state.aiServiceStatus = status;
        
        const statusElement = document.querySelector('#header-component .text-sm.text-gray-600 span');
        if (!statusElement) return;

        statusElement.className = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium';

        switch (status) {
            case 'ready':
                statusElement.classList.add('bg-green-100', 'text-green-800');
                statusElement.innerHTML = `
                    <span class="w-2 h-2 bg-green-500 rounded-full mr-1.5 animate-pulse"></span>
                    ${message || 'AI服务就绪'}
                `;
                break;
            case 'loading':
                statusElement.classList.add('bg-blue-100', 'text-blue-800');
                statusElement.innerHTML = `
                    <span class="w-2 h-2 bg-blue-500 rounded-full mr-1.5 animate-pulse"></span>
                    ${message || 'AI分析中...'}
                `;
                break;
            case 'error':
                statusElement.classList.add('bg-red-100', 'text-red-800');
                statusElement.innerHTML = `
                    <span class="w-2 h-2 bg-red-500 rounded-full mr-1.5"></span>
                    ${message || 'AI服务异常'}
                `;
                break;
        }
    },

    /**
     * 获取当前设置
     */
    getSettings() {
        return this.state.settings;
    },

    /**
     * 获取当前项目
     */
    getCurrentProject() {
        return this.state.currentProject;
    },

    /**
     * 获取所有项目
     */
    getProjects() {
        return this.state.projects;
    },

    /**
     * 添加新项目
     */
    addProject(projectName) {
        if (!this.state.projects.includes(projectName)) {
            this.state.projects.push(projectName);
            this.updateProjectSelector();
        }
    },

    /**
     * 更新项目选择器
     */
    updateProjectSelector() {
        const selector = document.getElementById('project-selector');
        if (!selector) return;

        const currentValue = selector.value;
        selector.innerHTML = '';
        this.state.projects.forEach(project => {
            const option = document.createElement('option');
            option.value = project;
            option.textContent = project;
            if (project === currentValue) {
                option.selected = true;
            }
            selector.appendChild(option);
        });
    }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Header;
}
