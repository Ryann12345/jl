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
        aiServiceStatus: 'ready', // ready, loading, error
        projects: ['2024春季招聘', '社会招聘', '校园招聘', '高端人才招聘']
    },

    /**
     * 初始化组件
     */
    init() {
        this.render();
        this.bindEvents();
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

        // 克隆模板内容
        const content = template.content.cloneNode(true);
        
        // 清空容器并添加新内容
        headerComponent.innerHTML = '';
        headerComponent.appendChild(content);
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
    },

    /**
     * 处理项目切换
     * @param {string} project - 新项目名称
     */
    handleProjectChange(project) {
        this.state.currentProject = project;
        
        // 显示提示
        Helpers.showToast(`已切换到项目：${project}`, 'info');
        
        // 可以在这里触发其他组件的更新
        // 例如：清空当前输入，加载项目历史记录等
    },

    /**
     * 更新AI服务状态
     * @param {string} status - 状态 (ready, loading, error)
     * @param {string} message - 状态消息
     */
    updateAIServiceStatus(status, message) {
        this.state.aiServiceStatus = status;
        
        const statusElement = document.querySelector('#header-component .text-sm.text-gray-600 span');
        if (!statusElement) return;

        // 移除所有状态类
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
     * 获取当前项目
     * @returns {string} 当前项目名称
     */
    getCurrentProject() {
        return this.state.currentProject;
    },

    /**
     * 获取所有项目
     * @returns {Array} 项目列表
     */
    getProjects() {
        return this.state.projects;
    },

    /**
     * 添加新项目
     * @param {string} projectName - 项目名称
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

        // 保存当前选中值
        const currentValue = selector.value;

        // 清空并重建选项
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

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Header;
}
