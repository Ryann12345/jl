/**
 * 中间面板组件
 * 负责显示AI匹配分和核心结论
 */

const MiddlePanel = {
    /**
     * 组件状态
     */
    state: {
        isLoading: false,
        hasResult: false,
        result: null,
        progress: 0,
        statusMessage: ''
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
        const template = document.getElementById('middle-panel-template');
        if (!template) {
            console.error('Middle panel template not found');
            return;
        }

        const middlePanel = document.getElementById('middle-panel');
        if (!middlePanel) {
            console.error('Middle panel container not found');
            return;
        }

        // 克隆模板内容
        const content = template.content.cloneNode(true);
        
        // 清空容器并添加新内容
        middlePanel.innerHTML = '';
        middlePanel.appendChild(content);
    },

    /**
     * 绑定事件
     */
    bindEvents() {
        // 可以在这里添加中间面板的事件处理
    },

    /**
     * 显示空状态
     */
    showEmptyState() {
        this.state.isLoading = false;
        this.state.hasResult = false;

        const emptyState = document.getElementById('middle-empty-state');
        const loadingState = document.getElementById('middle-loading-state');
        const resultState = document.getElementById('middle-result-state');

        if (emptyState) emptyState.classList.remove('hidden');
        if (loadingState) loadingState.classList.add('hidden');
        if (resultState) resultState.classList.add('hidden');
    },

    /**
     * 显示加载状态
     * @param {number} progress - 进度百分比
     * @param {string} message - 状态消息
     */
    showLoadingState(progress = 0, message = '正在分析...') {
        this.state.isLoading = true;
        this.state.hasResult = false;
        this.state.progress = progress;
        this.state.statusMessage = message;

        const emptyState = document.getElementById('middle-empty-state');
        const loadingState = document.getElementById('middle-loading-state');
        const resultState = document.getElementById('middle-result-state');

        if (emptyState) emptyState.classList.add('hidden');
        if (loadingState) loadingState.classList.remove('hidden');
        if (resultState) resultState.classList.add('hidden');

        // 更新进度
        this.updateProgress(progress, message);
    },

    /**
     * 更新进度
     * @param {number} progress - 进度百分比
     * @param {string} message - 状态消息
     */
    updateProgress(progress, message) {
        this.state.progress = progress;
        this.state.statusMessage = message;

        const progressBar = document.getElementById('analysis-progress');
        const statusText = document.getElementById('analysis-status');

        if (progressBar) {
            progressBar.style.width = `${progress}%`;
        }

        if (statusText) {
            statusText.textContent = message;
        }
    },

    /**
     * 显示结果状态
     * @param {Object} result - 分析结果
     */
    showResultState(result) {
        this.state.isLoading = false;
        this.state.hasResult = true;
        this.state.result = result;

        const emptyState = document.getElementById('middle-empty-state');
        const loadingState = document.getElementById('middle-loading-state');
        const resultState = document.getElementById('middle-result-state');

        if (emptyState) emptyState.classList.add('hidden');
        if (loadingState) loadingState.classList.add('hidden');
        if (resultState) resultState.classList.remove('hidden');

        // 填充数据
        this.populateResult(result);
    },

    /**
     * 填充结果数据
     * @param {Object} result - 分析结果
     */
    populateResult(result) {
        if (!result) return;

        // 分析时间
        const analysisTimeEl = document.getElementById('analysis-time');
        if (analysisTimeEl) {
            analysisTimeEl.textContent = result.analysisTime || Helpers.formatDateTime(new Date());
        }

        // 匹配分数
        this.updateScoreCircle(result.matchScore);

        // 匹配分标签
        this.updateScoreBadge(result.matchScore);

        // 各项匹配度
        const skillMatchEl = document.getElementById('skill-match');
        const experienceMatchEl = document.getElementById('experience-match');
        const educationMatchEl = document.getElementById('education-match');

        if (skillMatchEl) skillMatchEl.textContent = `${result.skillMatch}%`;
        if (experienceMatchEl) experienceMatchEl.textContent = `${result.experienceMatch}%`;
        if (educationMatchEl) educationMatchEl.textContent = `${result.educationMatch}%`;

        // 核心结论
        this.renderCoreConclusions(result.coreConclusions);
    },

    /**
     * 更新分数圆环
     * @param {number} score - 分数 (0-100)
     */
    updateScoreCircle(score) {
        const scoreEl = document.getElementById('match-score');
        const scoreCircle = document.getElementById('score-circle');

        // 更新分数显示
        if (scoreEl) {
            // 动画效果：从0逐渐增加到目标分数
            let currentScore = 0;
            const targetScore = score;
            const increment = targetScore / 30; // 30步完成动画
            
            const animateScore = () => {
                if (currentScore < targetScore) {
                    currentScore = Math.min(currentScore + increment, targetScore);
                    scoreEl.textContent = Math.round(currentScore);
                    requestAnimationFrame(animateScore);
                } else {
                    scoreEl.textContent = targetScore;
                }
            };
            
            animateScore();
        }

        // 更新圆环
        if (scoreCircle) {
            const circumference = 2 * Math.PI * 70; // 2 * π * r
            const offset = Helpers.calculateCircleOffset(score, circumference);
            
            // 设置颜色
            const color = Helpers.getScoreColor(score);
            scoreCircle.setAttribute('stroke', color);
            
            // 动画效果
            scoreCircle.style.transition = 'stroke-dashoffset 1s ease-in-out';
            scoreCircle.style.strokeDashoffset = offset;
        }
    },

    /**
     * 更新分数标签
     * @param {number} score - 分数
     */
    updateScoreBadge(score) {
        const badge = document.getElementById('match-score-badge');
        if (!badge) return;

        const label = Helpers.getScoreLabel(score);
        let badgeClass = 'bg-green-100 text-green-800';
        let icon = 'fa-check-circle';

        if (score >= 85) {
            badgeClass = 'bg-green-100 text-green-800';
            icon = 'fa-check-circle';
        } else if (score >= 70) {
            badgeClass = 'bg-yellow-100 text-yellow-800';
            icon = 'fa-star';
        } else if (score >= 50) {
            badgeClass = 'bg-orange-100 text-orange-800';
            icon = 'fa-exclamation-triangle';
        } else {
            badgeClass = 'bg-red-100 text-red-800';
            icon = 'fa-times-circle';
        }

        // 更新样式和内容
        badge.className = `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${badgeClass}`;
        badge.innerHTML = `<i class="fas ${icon} mr-1"></i>${label}`;
    },

    /**
     * 渲染核心结论
     * @param {Array} conclusions - 结论列表
     */
    renderCoreConclusions(conclusions) {
        const container = document.getElementById('core-conclusions');
        if (!container) return;

        if (!conclusions || conclusions.length === 0) {
            container.innerHTML = '<p class="text-sm text-gray-500">暂无核心结论</p>';
            return;
        }

        container.innerHTML = conclusions.map(conclusion => {
            let bgClass = 'bg-blue-50';
            let iconClass = 'bg-blue-100 text-blue-600';
            let icon = 'fa-check';

            switch (conclusion.type) {
                case 'success':
                    bgClass = 'bg-green-50';
                    iconClass = 'bg-green-100 text-green-600';
                    icon = 'fa-plus';
                    break;
                case 'warning':
                    bgClass = 'bg-yellow-50';
                    iconClass = 'bg-yellow-100 text-yellow-600';
                    icon = 'fa-exclamation-triangle';
                    break;
                case 'danger':
                    bgClass = 'bg-red-50';
                    iconClass = 'bg-red-100 text-red-600';
                    icon = 'fa-times';
                    break;
            }

            return `
                <div class="flex items-start space-x-3 p-3 ${bgClass} rounded-lg">
                    <div class="w-6 h-6 ${iconClass} rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <i class="fas ${icon} text-xs"></i>
                    </div>
                    <p class="text-sm text-gray-700">${conclusion.text}</p>
                </div>
            `;
        }).join('');
    },

    /**
     * 获取当前结果
     * @returns {Object|null} 分析结果
     */
    getResult() {
        return this.state.result;
    },

    /**
     * 检查是否有结果
     * @returns {boolean} 是否有结果
     */
    hasResult() {
        return this.state.hasResult;
    },

    /**
     * 检查是否正在加载
     * @returns {boolean} 是否加载中
     */
    isLoading() {
        return this.state.isLoading;
    }
};

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MiddlePanel;
}
