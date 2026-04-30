/**
 * 主控制器
 * 协调所有组件的工作流程
 */

const MainController = {
    /**
     * 应用状态
     */
    state: {
        isAnalyzing: false,
        lastResult: null,
        historyRecords: []
    },

    /**
     * 初始化应用
     */
    init() {
        console.log('AI招聘分析工作台初始化...');

        // 初始化所有组件
        this.initializeComponents();

        // 绑定全局事件
        this.bindGlobalEvents();

        // 初始化历史记录
        this.initHistoryRecords();

        console.log('AI招聘分析工作台初始化完成');
    },

    /**
     * 初始化所有组件
     */
    initializeComponents() {
        // 初始化头部组件
        Header.init();

        // 初始化简历面板
        ResumePanel.init();

        // 初始化JD面板
        JDPanel.init();

        // 初始化中间面板
        MiddlePanel.init();

        // 初始化右侧面板
        RightPanel.init();

        // 显示初始状态
        MiddlePanel.showEmptyState();
        RightPanel.showEmptyState();
    },

    /**
     * 绑定全局事件
     */
    bindGlobalEvents() {
        // 页面可见性变化时的处理
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                // 页面重新可见时，可以刷新某些状态
            }
        });

        // 键盘快捷键
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + Enter 开始分析
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                if (!this.state.isAnalyzing) {
                    this.startAnalysis();
                }
            }

            // Escape 取消操作
            if (e.key === 'Escape' && this.state.isAnalyzing) {
                this.cancelAnalysis();
            }
        });
    },

    /**
     * 初始化历史记录
     */
    initHistoryRecords() {
        // 从本地存储加载历史记录
        const savedHistory = Helpers.storage.get('analysisHistory', []);
        
        if (savedHistory && savedHistory.length > 0) {
            this.state.historyRecords = savedHistory;
        } else {
            // 使用默认的示例历史记录
            this.state.historyRecords = [
                {
                    id: '1',
                    candidateName: '张三',
                    positionName: 'Java开发工程师',
                    matchScore: 88,
                    analysisTime: '2024-01-14 15:30',
                    resumeData: {
                        text: '张三，男，30岁，5年Java开发经验...',
                        fileName: '张三_简历.pdf',
                        fileSize: 1024000
                    },
                    jdData: {
                        text: '招聘Java开发工程师，要求3年以上经验...',
                        fileName: 'JD_Java开发工程师.docx',
                        fileSize: 512000
                    },
                    result: {
                        matchScore: 88,
                        skillMatch: 92,
                        experienceMatch: 85,
                        educationMatch: 80,
                        coreConclusions: [
                            { type: 'success', text: '候选人具备岗位所需的核心技术栈' },
                            { type: 'success', text: '有大型电商平台项目经验' }
                        ],
                        skillGaps: [
                            { skill: 'Kubernetes', level: '了解', description: '缺乏实际项目经验', severity: 'medium' }
                        ],
                        experienceHighlights: [
                            { title: '5年Java开发经验', description: '远超岗位要求' },
                            { title: '大型项目经验', description: '曾参与高并发系统开发' }
                        ],
                        riskPoints: [
                            { type: 'warning', title: '薪资期望较高', description: '可能超出预算范围' }
                        ],
                        optimizationSuggestions: [
                            { order: 1, title: '技能评估面试', description: '重点考察实际项目经验' }
                        ]
                    }
                }
            ];
        }
    },

    /**
     * 当简历加载完成时的回调
     */
    onResumeLoaded() {
        this.updateStartButton();
    },

    /**
     * 当简历清空时的回调
     */
    onResumeCleared() {
        this.updateStartButton();
    },

    /**
     * 当JD加载完成时的回调
     */
    onJDLoaded() {
        this.updateStartButton();
    },

    /**
     * 当JD清空时的回调
     */
    onJDCleared() {
        this.updateStartButton();
    },

    /**
     * 更新开始分析按钮状态
     */
    updateStartButton() {
        const startBtn = document.getElementById('start-analysis-btn');
        const hintText = startBtn?.nextElementSibling;

        const hasResume = ResumePanel.hasValidResume();
        const hasJD = JDPanel.hasValidJD();
        const canStart = hasResume && hasJD;

        if (startBtn) {
            startBtn.disabled = !canStart;
        }

        if (hintText) {
            if (!hasResume && !hasJD) {
                hintText.textContent = '请先导入简历和岗位要求';
            } else if (!hasResume) {
                hintText.textContent = '请导入简历';
            } else if (!hasJD) {
                hintText.textContent = '请导入岗位要求';
            } else {
                hintText.textContent = '准备就绪，点击开始分析';
            }
        }
    },

    /**
     * 开始AI分析
     */
    async startAnalysis() {
        if (this.state.isAnalyzing) {
            return;
        }

        // 验证输入
        const resumeText = ResumePanel.getResumeText();
        const jdText = JDPanel.getJDText();

        if (!resumeText || !jdText) {
            Helpers.showToast('请先导入简历和岗位要求', 'warning');
            return;
        }

        // 设置分析状态
        this.state.isAnalyzing = true;
        
        // 更新UI
        this.disableUI();
        Header.updateAIServiceStatus('loading', 'AI分析中...');
        MiddlePanel.showLoadingState(0, '正在提取简历关键信息...');

        try {
            // 执行AI分析
            const result = await AIService.analyze(
                resumeText,
                jdText,
                (progress, message) => {
                    // 进度更新回调
                    MiddlePanel.updateProgress(progress, message);
                }
            );

            if (result.success) {
                // 分析成功
                this.state.lastResult = result.data;

                // 显示结果
                MiddlePanel.showResultState(result.data);
                RightPanel.showResultState(result.data);

                // 保存到历史记录
                this.saveToHistory(result.data);

                // 更新状态
                Header.updateAIServiceStatus('ready', 'AI服务就绪');
                Helpers.showToast('分析完成！', 'success');
            } else {
                // 分析失败
                throw new Error(result.error);
            }

        } catch (error) {
            console.error('分析失败:', error);
            
            // 恢复空状态
            MiddlePanel.showEmptyState();
            RightPanel.showEmptyState();
            
            // 显示错误
            Header.updateAIServiceStatus('error', '分析失败');
            Helpers.showToast(error.message || '分析失败，请重试', 'error');

        } finally {
            // 恢复UI
            this.state.isAnalyzing = false;
            this.enableUI();
        }
    },

    /**
     * 取消分析
     */
    cancelAnalysis() {
        if (!this.state.isAnalyzing) {
            return;
        }

        // 这里可以添加实际的取消逻辑
        // 目前只是模拟取消
        this.state.isAnalyzing = false;
        
        // 恢复UI
        this.enableUI();
        MiddlePanel.showEmptyState();
        RightPanel.showEmptyState();
        Header.updateAIServiceStatus('ready', 'AI服务就绪');
        
        Helpers.showToast('分析已取消', 'info');
    },

    /**
     * 禁用UI
     */
    disableUI() {
        const startBtn = document.getElementById('start-analysis-btn');
        if (startBtn) {
            startBtn.disabled = true;
            startBtn.innerHTML = `
                <div class="loading-spinner mr-2"></div>
                正在分析中...
            `;
        }
    },

    /**
     * 启用UI
     */
    enableUI() {
        const startBtn = document.getElementById('start-analysis-btn');
        if (startBtn) {
            startBtn.innerHTML = `
                <i class="fas fa-rocket mr-2"></i>
                开始 AI 匹配分析
            `;
        }
        this.updateStartButton();
    },

    /**
     * 保存到历史记录
     * @param {Object} result - 分析结果
     */
    saveToHistory(result) {
        const record = {
            id: Helpers.generateId(),
            candidateName: result.candidateName,
            positionName: result.positionName,
            matchScore: result.matchScore,
            analysisTime: result.analysisTime,
            resumeData: {
                text: ResumePanel.getResumeText(),
                fileName: ResumePanel.state.fileName,
                fileSize: ResumePanel.state.fileSize
            },
            jdData: {
                text: JDPanel.getJDText(),
                fileName: JDPanel.state.fileName,
                fileSize: JDPanel.state.fileSize
            },
            result: result
        };

        // 添加到历史记录开头
        this.state.historyRecords.unshift(record);

        // 限制历史记录数量（最多保存20条）
        if (this.state.historyRecords.length > 20) {
            this.state.historyRecords = this.state.historyRecords.slice(0, 20);
        }

        // 保存到本地存储
        Helpers.storage.set('analysisHistory', this.state.historyRecords);

        // 刷新历史记录显示
        RightPanel.renderHistoryRecords();
    },

    /**
     * 加载历史记录
     * @param {number} index - 历史记录索引
     */
    loadHistory(index) {
        const record = this.state.historyRecords[index];
        if (!record) {
            Helpers.showToast('历史记录不存在', 'error');
            return;
        }

        // 确认加载
        this.confirmLoadHistory(record);
    },

    /**
     * 确认加载历史记录
     * @param {Object} record - 历史记录
     */
    confirmLoadHistory(record) {
        // 这里可以添加确认对话框
        // 目前直接加载

        // 恢复简历数据
        if (record.resumeData) {
            ResumePanel.setResumeData(record.resumeData);
        }

        // 恢复JD数据
        if (record.jdData) {
            JDPanel.setJDData(record.jdData);
        }

        // 恢复分析结果
        if (record.result) {
            this.state.lastResult = record.result;
            MiddlePanel.showResultState(record.result);
            RightPanel.showResultState(record.result);
        }

        // 更新按钮状态
        this.updateStartButton();

        Helpers.showToast(`已加载：${record.candidateName}`, 'info');
    },

    /**
     * 清空所有数据
     */
    clearAll() {
        // 清空简历和JD
        ResumePanel.clearResume();
        JDPanel.clearJD();

        // 清空结果
        MiddlePanel.showEmptyState();
        RightPanel.showEmptyState();

        this.state.lastResult = null;

        Helpers.showToast('已清空所有数据', 'info');
    },

    /**
     * 导出分析报告
     */
    exportReport() {
        if (!this.state.lastResult) {
            Helpers.showToast('没有可导出的分析结果', 'warning');
            return;
        }

        try {
            // 生成报告内容
            const report = this.generateReport(this.state.lastResult);
            
            // 创建下载链接
            const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `匹配分析报告_${this.state.lastResult.candidateName}_${new Date().toISOString().slice(0, 10)}.txt`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            Helpers.showToast('报告导出成功', 'success');

        } catch (error) {
            console.error('导出失败:', error);
            Helpers.showToast('导出失败，请重试', 'error');
        }
    },

    /**
     * 生成报告内容
     * @param {Object} result - 分析结果
     * @returns {string} 报告文本
     */
    generateReport(result) {
        const lines = [];
        
        lines.push('='.repeat(60));
        lines.push('简历岗位匹配分析报告');
        lines.push('='.repeat(60));
        lines.push('');
        
        // 基本信息
        lines.push(`候选人：${result.candidateName}`);
        lines.push(`应聘岗位：${result.positionName}`);
        lines.push(`分析时间：${result.analysisTime}`);
        lines.push('');
        
        // 匹配分数
        lines.push('-'.repeat(40));
        lines.push('匹配度评分');
        lines.push('-'.repeat(40));
        lines.push(`总匹配度：${result.matchScore}分`);
        lines.push(`技能匹配：${result.skillMatch}%`);
        lines.push(`经验匹配：${result.experienceMatch}%`);
        lines.push(`学历匹配：${result.educationMatch}%`);
        lines.push('');
        
        // 核心结论
        if (result.coreConclusions && result.coreConclusions.length > 0) {
            lines.push('-'.repeat(40));
            lines.push('核心结论');
            lines.push('-'.repeat(40));
            result.coreConclusions.forEach((conclusion, index) => {
                lines.push(`${index + 1}. ${conclusion.text}`);
            });
            lines.push('');
        }
        
        // 技能差距
        if (result.skillGaps && result.skillGaps.length > 0) {
            lines.push('-'.repeat(40));
            lines.push('技能差距');
            lines.push('-'.repeat(40));
            result.skillGaps.forEach((gap, index) => {
                lines.push(`${index + 1}. ${gap.skill} (${gap.level})`);
                lines.push(`   ${gap.description}`);
            });
            lines.push('');
        }
        
        // 经历亮点
        if (result.experienceHighlights && result.experienceHighlights.length > 0) {
            lines.push('-'.repeat(40));
            lines.push('经历亮点');
            lines.push('-'.repeat(40));
            result.experienceHighlights.forEach((highlight, index) => {
                lines.push(`${index + 1}. ${highlight.title}`);
                lines.push(`   ${highlight.description}`);
            });
            lines.push('');
        }
        
        // 风险点
        if (result.riskPoints && result.riskPoints.length > 0) {
            lines.push('-'.repeat(40));
            lines.push('风险点');
            lines.push('-'.repeat(40));
            result.riskPoints.forEach((risk, index) => {
                lines.push(`${index + 1}. ${risk.title}`);
                lines.push(`   ${risk.description}`);
            });
            lines.push('');
        }
        
        // 优化建议
        if (result.optimizationSuggestions && result.optimizationSuggestions.length > 0) {
            lines.push('-'.repeat(40));
            lines.push('优化建议');
            lines.push('-'.repeat(40));
            result.optimizationSuggestions.forEach((suggestion) => {
                lines.push(`${suggestion.order}. ${suggestion.title}`);
                lines.push(`   ${suggestion.description}`);
            });
            lines.push('');
        }
        
        lines.push('='.repeat(60));
        lines.push('报告生成时间：' + new Date().toLocaleString());
        lines.push('='.repeat(60));
        
        return lines.join('\n');
    }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    MainController.init();
});

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MainController;
}
