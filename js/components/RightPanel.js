/**
 * 右侧面板组件
 * 负责显示技能差距、风险点、优化建议和历史记录
 */

const RightPanel = {
    /**
     * 组件状态
     */
    state: {
        hasResult: false,
        result: null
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
        const template = document.getElementById('right-panel-template');
        if (!template) {
            console.error('Right panel template not found');
            return;
        }

        const rightPanel = document.getElementById('right-panel');
        if (!rightPanel) {
            console.error('Right panel container not found');
            return;
        }

        // 克隆模板内容
        const content = template.content.cloneNode(true);
        
        // 清空容器并添加新内容
        rightPanel.innerHTML = '';
        rightPanel.appendChild(content);
    },

    /**
     * 绑定事件
     */
    bindEvents() {
        // 可以在这里添加右侧面板的事件处理
    },

    /**
     * 显示空状态
     */
    showEmptyState() {
        this.state.hasResult = false;
        this.state.result = null;

        const emptyState = document.getElementById('right-empty-state');
        const resultState = document.getElementById('right-result-state');

        if (emptyState) emptyState.classList.remove('hidden');
        if (resultState) resultState.classList.add('hidden');
    },

    /**
     * 显示结果状态
     * @param {Object} result - 分析结果
     */
    showResultState(result) {
        this.state.hasResult = true;
        this.state.result = result;

        const emptyState = document.getElementById('right-empty-state');
        const resultState = document.getElementById('right-result-state');

        if (emptyState) emptyState.classList.add('hidden');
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

        // 技能差距
        this.renderSkillGaps(result.skillGaps);

        // 经历亮点
        this.renderExperienceHighlights(result.experienceHighlights);

        // 风险点
        this.renderRiskPoints(result.riskPoints);

        // 优化建议
        this.renderOptimizationSuggestions(result.optimizationSuggestions);

        // 历史记录
        this.renderHistoryRecords();
    },

    /**
     * 渲染技能差距
     * @param {Array} skillGaps - 技能差距列表
     */
    renderSkillGaps(skillGaps) {
        const container = document.getElementById('skill-gaps');
        if (!container) return;

        if (!skillGaps || skillGaps.length === 0) {
            container.innerHTML = '<p class="text-sm text-gray-500 text-center py-4">暂无技能差距</p>';
            return;
        }

        container.innerHTML = skillGaps.map(gap => {
            let bgClass = 'bg-orange-50';
            let levelClass = 'text-orange-600';

            switch (gap.severity) {
                case 'high':
                    bgClass = 'bg-orange-50';
                    levelClass = 'text-orange-600';
                    break;
                case 'medium':
                    bgClass = 'bg-yellow-50';
                    levelClass = 'text-yellow-600';
                    break;
                case 'low':
                    bgClass = 'bg-blue-50';
                    levelClass = 'text-blue-600';
                    break;
            }

            return `
                <div class="p-3 ${bgClass} rounded-lg">
                    <div class="flex items-center justify-between mb-1">
                        <span class="text-sm font-medium text-gray-800">${gap.skill}</span>
                        <span class="text-xs ${levelClass}">${gap.level}</span>
                    </div>
                    <p class="text-xs text-gray-500">${gap.description}</p>
                </div>
            `;
        }).join('');
    },

    /**
     * 渲染经历亮点
     * @param {Array} highlights - 亮点列表
     */
    renderExperienceHighlights(highlights) {
        const container = document.getElementById('experience-highlights');
        if (!container) return;

        if (!highlights || highlights.length === 0) {
            container.innerHTML = '<p class="text-sm text-gray-500 text-center py-4">暂无经历亮点</p>';
            return;
        }

        container.innerHTML = highlights.map(highlight => `
            <div class="flex items-start space-x-3">
                <div class="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <i class="fas fa-check text-green-600 text-xs"></i>
                </div>
                <div>
                    <p class="text-sm text-gray-800 font-medium">${highlight.title}</p>
                    <p class="text-xs text-gray-500 mt-1">${highlight.description}</p>
                </div>
            </div>
        `).join('');
    },

    /**
     * 渲染风险点
     * @param {Array} risks - 风险点列表
     */
    renderRiskPoints(risks) {
        const container = document.getElementById('risk-points');
        if (!container) return;

        if (!risks || risks.length === 0) {
            container.innerHTML = '<p class="text-sm text-gray-500 text-center py-4">暂无风险点</p>';
            return;
        }

        container.innerHTML = risks.map(risk => {
            let bgClass = 'bg-red-50';
            let borderClass = 'border-red-500';

            if (risk.type === 'warning') {
                bgClass = 'bg-yellow-50';
                borderClass = 'border-yellow-500';
            }

            return `
                <div class="p-3 ${bgClass} rounded-lg border-l-4 ${borderClass}">
                    <p class="text-sm font-medium text-gray-800 mb-1">${risk.title}</p>
                    <p class="text-xs text-gray-500">${risk.description}</p>
                </div>
            `;
        }).join('');
    },

    /**
     * 渲染优化建议
     * @param {Array} suggestions - 建议列表
     */
    renderOptimizationSuggestions(suggestions) {
        const container = document.getElementById('optimization-suggestions');
        if (!container) return;

        if (!suggestions || suggestions.length === 0) {
            container.innerHTML = '<p class="text-sm text-gray-500 text-center py-4">暂无优化建议</p>';
            return;
        }

        container.innerHTML = suggestions.map(suggestion => `
            <div class="flex items-start space-x-3 p-3 bg-purple-50 rounded-lg">
                <div class="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span class="text-purple-600 text-xs font-bold">${suggestion.order}</span>
                </div>
                <div>
                    <p class="text-sm font-medium text-gray-800">${suggestion.title}</p>
                    <p class="text-xs text-gray-500 mt-1">${suggestion.description}</p>
                </div>
            </div>
        `).join('');
    },

    /**
     * 渲染历史记录
     */
    renderHistoryRecords() {
        const container = document.getElementById('history-records');
        if (!container) return;

        // 获取历史记录
        const records = AIService.getHistoryRecords();

        if (!records || records.length === 0) {
            container.innerHTML = '<p class="text-sm text-gray-500 text-center py-4">暂无历史记录</p>';
            return;
        }

        container.innerHTML = records.map((record, index) => {
            // 根据分数确定颜色
            let scoreClass = 'text-green-600';
            let iconClass = 'bg-blue-100 text-blue-500';

            if (record.matchScore >= 80) {
                scoreClass = 'text-green-600';
                iconClass = 'bg-green-100 text-green-500';
            } else if (record.matchScore >= 60) {
                scoreClass = 'text-yellow-600';
                iconClass = 'bg-yellow-100 text-yellow-500';
            } else {
                scoreClass = 'text-red-600';
                iconClass = 'bg-red-100 text-red-500';
            }

            return `
                <div class="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors" onclick="MainController.loadHistory(${index})">
                    <div class="flex items-center space-x-3">
                        <div class="w-8 h-8 ${iconClass} rounded-lg flex items-center justify-center">
                            <i class="fas fa-user text-xs"></i>
                        </div>
                        <div>
                            <p class="text-xs font-medium text-gray-800">${record.candidateName} - ${record.positionName}</p>
                            <p class="text-xs text-gray-400">${record.analysisTime.split(' ')[0]}</p>
                        </div>
                    </div>
                    <span class="text-sm font-bold ${scoreClass}">${record.matchScore}分</span>
                </div>
            `;
        }).join('');
    },

    /**
     * 检查是否有结果
     * @returns {boolean} 是否有结果
     */
    hasResult() {
        return this.state.hasResult;
    },

    /**
     * 获取当前结果
     * @returns {Object|null} 分析结果
     */
    getResult() {
        return this.state.result;
    }
};

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = RightPanel;
}
