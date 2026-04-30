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
        result: null,
        evidenceModalOpen: false,
        currentEvidence: null
    },

    /**
     * 初始化组件
     */
    init() {
        this.render();
        this.initEvidenceModal();
        this.bindEvents();
    },

    /**
     * 初始化证据弹窗
     */
    initEvidenceModal() {
        const modalsContainer = document.getElementById('modals-container');
        if (!modalsContainer) return;

        const evidenceTemplate = document.getElementById('evidence-modal-template');
        if (evidenceTemplate) {
            const evidenceContent = evidenceTemplate.content.cloneNode(true);
            modalsContainer.appendChild(evidenceContent);
        }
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

        const content = template.content.cloneNode(true);
        rightPanel.innerHTML = '';
        rightPanel.appendChild(content);
    },

    /**
     * 绑定事件
     */
    bindEvents() {
        document.addEventListener('click', (e) => {
            const evidenceModal = document.getElementById('evidence-modal');
            
            if (evidenceModal && !evidenceModal.contains(e.target) && 
                !e.target.closest('.evidence-btn') && !e.target.closest('#evidence-modal')) {
                if (this.state.evidenceModalOpen) {
                    this.closeEvidenceModal();
                }
            }
        });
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

        container.innerHTML = skillGaps.map((gap, index) => {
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

            const hasEvidence = gap.evidence && Object.keys(gap.evidence).length > 0;

            return `
                <div class="p-3 ${bgClass} rounded-lg cursor-pointer hover:shadow-sm transition-shadow" onclick="${hasEvidence ? `RightPanel.openEvidenceModal('skillGap', ${index})` : ''}">
                    <div class="flex items-center justify-between mb-1">
                        <span class="text-sm font-medium text-gray-800">${gap.skill}</span>
                        <div class="flex items-center space-x-2">
                            <span class="text-xs ${levelClass}">${gap.level}</span>
                            ${hasEvidence ? `<i class="fas fa-chevron-right text-xs text-gray-400"></i>` : ''}
                        </div>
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

        container.innerHTML = highlights.map((highlight, index) => {
            const hasEvidence = highlight.evidence && Object.keys(highlight.evidence).length > 0;
            return `
            <div class="flex items-start space-x-3 p-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors" onclick="${hasEvidence ? `RightPanel.openEvidenceModal('highlight', ${index})` : ''}">
                <div class="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <i class="fas fa-check text-green-600 text-xs"></i>
                </div>
                <div class="flex-1">
                    <div class="flex items-center justify-between">
                        <p class="text-sm text-gray-800 font-medium">${highlight.title}</p>
                        ${hasEvidence ? `<i class="fas fa-chevron-right text-xs text-gray-400"></i>` : ''}
                    </div>
                    <p class="text-xs text-gray-500 mt-1">${highlight.description}</p>
                </div>
            </div>
        `}).join('');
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

        container.innerHTML = risks.map((risk, index) => {
            let bgClass = 'bg-red-50';
            let borderClass = 'border-red-500';

            if (risk.type === 'warning') {
                bgClass = 'bg-yellow-50';
                borderClass = 'border-yellow-500';
            }

            const hasEvidence = risk.evidence && Object.keys(risk.evidence).length > 0;

            return `
                <div class="p-3 ${bgClass} rounded-lg border-l-4 ${borderClass} cursor-pointer hover:shadow-sm transition-shadow" onclick="${hasEvidence ? `RightPanel.openEvidenceModal('risk', ${index})` : ''}">
                    <div class="flex items-start justify-between">
                        <div class="flex-1">
                            <p class="text-sm font-medium text-gray-800 mb-1">${risk.title}</p>
                            <p class="text-xs text-gray-500">${risk.description}</p>
                        </div>
                        ${hasEvidence ? `<i class="fas fa-chevron-right text-xs text-gray-400 mt-1 ml-2"></i>` : ''}
                    </div>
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

        container.innerHTML = suggestions.map((suggestion, index) => {
            const hasEvidence = suggestion.evidence && Object.keys(suggestion.evidence).length > 0;
            return `
            <div class="flex items-start space-x-3 p-3 bg-purple-50 rounded-lg cursor-pointer hover:bg-purple-100 transition-colors" onclick="${hasEvidence ? `RightPanel.openEvidenceModal('suggestion', ${index})` : ''}">
                <div class="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span class="text-purple-600 text-xs font-bold">${suggestion.order}</span>
                </div>
                <div class="flex-1">
                    <div class="flex items-center justify-between">
                        <p class="text-sm font-medium text-gray-800">${suggestion.title}</p>
                        ${hasEvidence ? `<i class="fas fa-chevron-right text-xs text-gray-400"></i>` : ''}
                    </div>
                    <p class="text-xs text-gray-500 mt-1">${suggestion.description}</p>
                </div>
            </div>
        `}).join('');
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
    },

    /**
     * 打开证据来源弹窗
     * @param {string} type - 证据类型 ('skillGap', 'highlight', 'risk', 'suggestion')
     * @param {number} index - 证据索引
     */
    openEvidenceModal(type, index) {
        const evidence = this._getEvidence(type, index);
        if (!evidence) {
            Helpers.showToast('暂无详细证据', 'info');
            return;
        }

        this.state.evidenceModalOpen = true;
        this.state.currentEvidence = { type, index, evidence };

        const modal = document.getElementById('evidence-modal');
        if (!modal) return;

        const titleEl = document.getElementById('evidence-modal-title');
        const contentEl = document.getElementById('evidence-modal-content');

        const typeNames = {
            skillGap: '技能差距分析',
            highlight: '经历亮点分析',
            risk: '风险点分析',
            suggestion: '优化建议分析'
        };

        if (titleEl) {
            titleEl.textContent = typeNames[type] || '证据来源';
        }

        if (contentEl) {
            contentEl.innerHTML = this._renderEvidenceContent(evidence, type);
        }

        modal.classList.remove('hidden');
    },

    /**
     * 关闭证据来源弹窗
     */
    closeEvidenceModal() {
        this.state.evidenceModalOpen = false;
        this.state.currentEvidence = null;

        const modal = document.getElementById('evidence-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    },

    /**
     * 获取指定类型和索引的证据
     * @param {string} type - 证据类型
     * @param {number} index - 证据索引
     * @returns {Object|null} 证据对象
     */
    _getEvidence(type, index) {
        const result = this.state.result;
        if (!result) return null;

        switch (type) {
            case 'skillGap':
                return result.skillGaps && result.skillGaps[index] ? result.skillGaps[index].evidence : null;
            case 'highlight':
                return result.experienceHighlights && result.experienceHighlights[index] ? result.experienceHighlights[index].evidence : null;
            case 'risk':
                return result.riskPoints && result.riskPoints[index] ? result.riskPoints[index].evidence : null;
            case 'suggestion':
                return result.optimizationSuggestions && result.optimizationSuggestions[index] ? result.optimizationSuggestions[index].evidence : null;
            default:
                return null;
        }
    },

    /**
     * 渲染证据内容
     * @param {Object} evidence - 证据对象
     * @param {string} type - 证据类型
     * @returns {string} HTML字符串
     */
    _renderEvidenceContent(evidence, type) {
        if (!evidence || Object.keys(evidence).length === 0) {
            return '<p class="text-sm text-gray-500 text-center py-4">暂无详细证据</p>';
        }

        const positionTypes = {
            frontend: '前端开发',
            backend: '后端开发',
            algorithm: '算法工程师',
            llm: '大模型/AI',
            data: '数据分析',
            product: '产品经理',
            design: '设计师',
            testing: '测试工程师',
            operations: '运维/DevOps',
            management: '技术管理'
        };

        const items = [];

        if (evidence.jdType !== undefined) {
            items.push({
                label: 'JD岗位类型',
                value: positionTypes[evidence.jdType] || evidence.jdType,
                icon: 'fa-briefcase',
                color: 'text-green-600'
            });
        }

        if (evidence.resumeType !== undefined) {
            items.push({
                label: '简历岗位类型倾向',
                value: positionTypes[evidence.resumeType] || evidence.resumeType,
                icon: 'fa-user',
                color: 'text-blue-600'
            });
        }

        if (evidence.penalty !== undefined) {
            const penaltyPercent = Math.round(evidence.penalty * 100);
            items.push({
                label: '岗位类型差异惩罚系数',
                value: `${penaltyPercent}%`,
                icon: 'fa-exclamation-triangle',
                color: 'text-orange-600',
                highlight: true
            });
        }

        if (evidence.isTypeMismatch === true) {
            items.push({
                label: '类型不匹配标记',
                value: '是',
                icon: 'fa-times-circle',
                color: 'text-red-600',
                highlight: true
            });
        }

        if (evidence.score !== undefined) {
            items.push({
                label: '匹配分数',
                value: `${evidence.score}分`,
                icon: 'fa-chart-pie',
                color: 'text-purple-600'
            });
        }

        if (evidence.weight !== undefined) {
            const weightPercent = Math.round(evidence.weight * 100);
            items.push({
                label: '权重占比',
                value: `${weightPercent}%`,
                icon: 'fa-balance-scale',
                color: 'text-gray-600'
            });
        }

        if (evidence.actual !== undefined) {
            items.push({
                label: '候选人实际值',
                value: evidence.actual,
                icon: 'fa-user-check',
                color: 'text-blue-600'
            });
        }

        if (evidence.required !== undefined) {
            items.push({
                label: '岗位要求值',
                value: evidence.required,
                icon: 'fa-clipboard-check',
                color: 'text-green-600'
            });
        }

        if (evidence.extra !== undefined) {
            items.push({
                label: '超出要求',
                value: `${evidence.extra}年`,
                icon: 'fa-arrow-up',
                color: 'text-green-600'
            });
        }

        if (evidence.deficit !== undefined) {
            items.push({
                label: '差距',
                value: `${evidence.deficit}年`,
                icon: 'fa-arrow-down',
                color: 'text-red-600',
                highlight: true
            });
        }

        if (evidence.category !== undefined) {
            const categoryNames = {
                programming: '编程语言',
                frameworks: '框架',
                databases: '数据库',
                tools: '工具'
            };
            items.push({
                label: '技能分类',
                value: categoryNames[evidence.category] || evidence.category,
                icon: 'fa-tags',
                color: 'text-blue-600'
            });
        }

        if (evidence.isKeySkill !== undefined) {
            items.push({
                label: '是否核心技能',
                value: evidence.isKeySkill ? '是' : '否',
                icon: evidence.isKeySkill ? 'fa-star' : 'fa-minus',
                color: evidence.isKeySkill ? 'text-yellow-600' : 'text-gray-600'
            });
        }

        if (evidence.jobChanges !== undefined) {
            items.push({
                label: '估算跳槽次数',
                value: evidence.jobChanges,
                icon: 'fa-exchange-alt',
                color: 'text-orange-600',
                highlight: evidence.jobChanges >= 2
            });
        }

        if (evidence.yearsExperience !== undefined) {
            items.push({
                label: '工作年限',
                value: `${evidence.yearsExperience}年`,
                icon: 'fa-calendar',
                color: 'text-blue-600'
            });
        }

        if (evidence.skillMatch !== undefined) {
            items.push({
                label: '技能匹配分',
                value: `${evidence.skillMatch}%`,
                icon: 'fa-code',
                color: 'text-blue-600'
            });
        }

        if (evidence.education !== undefined) {
            items.push({
                label: '学历背景',
                value: evidence.education,
                icon: 'fa-graduation-cap',
                color: 'text-purple-600'
            });
        }

        if (evidence.hasLargeProject === true) {
            items.push({
                label: '大型项目经验',
                value: '有',
                icon: 'fa-project-diagram',
                color: 'text-green-600'
            });
        }

        if (evidence.keywords && Array.isArray(evidence.keywords)) {
            items.push({
                label: '检测到的关键词',
                value: evidence.keywords.join(', '),
                icon: 'fa-search',
                color: 'text-blue-600'
            });
        }

        if (evidence.skillCount !== undefined) {
            items.push({
                label: '识别到的技能数量',
                value: evidence.skillCount,
                icon: 'fa-list-ol',
                color: 'text-blue-600'
            });
        }

        if (evidence.skills && Array.isArray(evidence.skills)) {
            items.push({
                label: '识别到的技能',
                value: evidence.skills.slice(0, 5).join(', ') + (evidence.skills.length > 5 ? `...等${evidence.skills.length}项` : ''),
                icon: 'fa-tools',
                color: 'text-blue-600'
            });
        }

        if (evidence.threshold !== undefined) {
            items.push({
                label: '评估阈值',
                value: `${evidence.threshold}分`,
                icon: 'fa-gauge',
                color: 'text-gray-600'
            });
        }

        if (evidence.confidence !== undefined) {
            items.push({
                label: '置信度',
                value: `${evidence.confidence}%`,
                icon: 'fa-percentage',
                color: 'text-green-600'
            });
        }

        if (evidence.skillGaps && Array.isArray(evidence.skillGaps)) {
            items.push({
                label: '相关技能差距',
                value: evidence.skillGaps.map(g => g.skill).join(', '),
                icon: 'fa-exclamation-circle',
                color: 'text-orange-600',
                highlight: true
            });
        }

        if (evidence.scores) {
            items.push({
                label: '综合评分参考',
                value: `总分: ${evidence.scores.total || '-'} | 技能: ${evidence.scores.skill || '-'}% | 经验: ${evidence.scores.experience || '-'}% | 学历: ${evidence.scores.education || '-'}%`,
                icon: 'fa-chart-bar',
                color: 'text-purple-600'
            });
        }

        if (items.length === 0) {
            return `<div class="bg-gray-50 rounded-lg p-4">
                <pre class="text-xs text-gray-600 whitespace-pre-wrap">${JSON.stringify(evidence, null, 2)}</pre>
            </div>`;
        }

        return items.map(item => `
            <div class="flex items-start space-x-3 p-3 ${item.highlight ? 'bg-yellow-50 border border-yellow-200' : 'bg-gray-50'} rounded-lg mb-2">
                <div class="w-8 h-8 ${item.highlight ? 'bg-yellow-100' : 'bg-white'} rounded-lg flex items-center justify-center flex-shrink-0">
                    <i class="fas ${item.icon} ${item.color}"></i>
                </div>
                <div class="flex-1">
                    <p class="text-xs text-gray-500">${item.label}</p>
                    <p class="text-sm font-medium text-gray-800 ${item.highlight ? 'text-yellow-800' : ''}">${item.value}</p>
                </div>
            </div>
        `).join('') + `
            <div class="mt-4 pt-3 border-t border-gray-200">
                <p class="text-xs text-gray-400 text-center">
                    <i class="fas fa-info-circle mr-1"></i>
                    以上数据基于 AI 分析结果自动生成
                </p>
            </div>
        `;
    }
};

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = RightPanel;
}
