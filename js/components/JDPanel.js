/**
 * JD输入面板组件
 * 负责岗位要求的上传、导入和预览
 */

const JDPanel = {
    /**
     * 组件状态
     */
    state: {
        jdText: '',
        jdFile: null,
        fileName: '',
        fileSize: 0,
        isUploadMode: true,
        isValid: false,
        parsedFields: null
    },

    /**
     * 初始化组件
     */
    init() {
        this.render();
        this.bindEvents();
        this.bindDragDrop();
    },

    /**
     * 渲染组件
     */
    render() {
        // JD面板的渲染已经包含在left-panel-template中
        // 这里只需要确保状态正确
    },

    /**
     * 绑定事件
     */
    bindEvents() {
        // 监听文件输入
        const fileInput = document.getElementById('jd-file-input');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                this.handleJDUpload(e);
            });
        }

        // 监听文本输入
        const textarea = document.getElementById('jd-textarea');
        if (textarea) {
            textarea.addEventListener('input', Helpers.debounce(() => {
                this.validateInput();
            }, 300));
        }
    },

    /**
     * 绑定拖拽事件
     */
    bindDragDrop() {
        const uploadArea = document.getElementById('jd-upload-area');
        if (!uploadArea) return;

        // 拖拽进入
        uploadArea.addEventListener('dragenter', (e) => {
            e.preventDefault();
            e.stopPropagation();
            uploadArea.classList.add('drag-over');
        });

        // 拖拽离开
        uploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            e.stopPropagation();
            uploadArea.classList.remove('drag-over');
        });

        // 拖拽经过
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.stopPropagation();
        });

        // 拖拽放置
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            e.stopPropagation();
            uploadArea.classList.remove('drag-over');

            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.processFile(files[0]);
            }
        });
    },

    /**
     * 显示上传模式
     */
    showJDUpload() {
        this.state.isUploadMode = true;
        
        const uploadArea = document.getElementById('jd-upload-area');
        const textInputArea = document.getElementById('jd-text-input-area');
        
        if (uploadArea) uploadArea.classList.remove('hidden');
        if (textInputArea) textInputArea.classList.add('hidden');
    },

    /**
     * 显示文本输入模式
     */
    showJDTextInput() {
        this.state.isUploadMode = false;
        
        const uploadArea = document.getElementById('jd-upload-area');
        const textInputArea = document.getElementById('jd-text-input-area');
        
        if (uploadArea) uploadArea.classList.add('hidden');
        if (textInputArea) textInputArea.classList.remove('hidden');
        
        // 聚焦文本框
        const textarea = document.getElementById('jd-textarea');
        if (textarea) textarea.focus();
    },

    /**
     * 处理JD上传
     * @param {Event} event - 文件选择事件
     */
    handleJDUpload(event) {
        const file = event.target.files[0];
        if (file) {
            this.processFile(file);
        }
    },

    /**
     * 处理文件
     * @param {File} file - 文件对象
     */
    processFile(file) {
        // 验证文件类型
        const allowedTypes = ['application/pdf', 'application/msword', 
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
        
        // 检查扩展名作为补充
        const extension = Helpers.getFileExtension(file.name);
        const allowedExtensions = ['pdf', 'doc', 'docx', 'txt'];
        
        if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(extension)) {
            Helpers.showToast('不支持的文件格式，请上传 PDF、Word 或 TXT 文件', 'error');
            return;
        }

        // 验证文件大小 (最大 10MB)
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (file.size > maxSize) {
            Helpers.showToast('文件大小超过限制（最大 10MB）', 'error');
            return;
        }

        // 保存文件信息
        this.state.jdFile = file;
        this.state.fileName = file.name;
        this.state.fileSize = file.size;
        this.state.isValid = true;

        // 读取文件内容（对于文本文件）
        if (file.type === 'text/plain' || extension === 'txt') {
            this.readTextFile(file);
        } else {
            // 对于 PDF/Word，暂时使用文件名作为预览
            this.state.jdText = `岗位要求文件：${file.name}`;
            this.showPreview();
        }

        // 通知主控制器
        MainController.onJDLoaded();
    },

    /**
     * 读取文本文件
     * @param {File} file - 文件对象
     */
    readTextFile(file) {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            this.state.jdText = e.target.result;
            this.showPreview();
        };

        reader.onerror = () => {
            Helpers.showToast('文件读取失败', 'error');
        };

        reader.readAsText(file, 'UTF-8');
    },

    /**
     * 导入文本JD
     */
    importJDText() {
        const textarea = document.getElementById('jd-textarea');
        if (!textarea) return;

        const text = textarea.value.trim();
        
        if (!text) {
            Helpers.showToast('请输入岗位要求内容', 'warning');
            return;
        }

        // 验证文本长度
        if (text.length < 30) {
            Helpers.showToast('岗位要求内容过短，请提供更详细的信息', 'warning');
            return;
        }

        this.state.jdText = text;
        this.state.fileName = '手动输入岗位要求';
        this.state.fileSize = new Blob([text]).size;
        this.state.isValid = true;

        this.showPreview();
        MainController.onJDLoaded();
        
        Helpers.showToast('岗位要求导入成功', 'success');
    },

    /**
     * 显示解析状态
     * @param {string} status - 解析状态消息
     */
    showParsingState(status = '正在解析岗位要求...') {
        const uploadArea = document.getElementById('jd-upload-area');
        const textInputArea = document.getElementById('jd-text-input-area');
        const parsingState = document.getElementById('jd-parsing-state');
        const preview = document.getElementById('jd-preview');
        
        if (uploadArea) uploadArea.classList.add('hidden');
        if (textInputArea) textInputArea.classList.add('hidden');
        if (preview) preview.classList.add('hidden');
        if (parsingState) parsingState.classList.remove('hidden');

        const statusEl = document.getElementById('jd-parsing-status');
        if (statusEl) statusEl.textContent = status;
    },

    /**
     * 隐藏解析状态
     */
    hideParsingState() {
        const parsingState = document.getElementById('jd-parsing-state');
        if (parsingState) parsingState.classList.add('hidden');
    },

    /**
     * 解析JD内容，提取关键字段
     */
    parseJDFields() {
        if (!this.state.jdText || this.state.jdText.length < 10) {
            return null;
        }

        const text = this.state.jdText;
        const lowerText = text.toLowerCase();

        const positionName = this._extractPositionName(text);
        const requiredYears = this._extractRequiredYears(text);
        const requiredEducation = this._extractRequiredEducation(text);
        const skills = this._extractSkills(lowerText);
        const positionType = this._detectPositionType(lowerText, skills, positionName);

        return {
            positionName,
            requiredYears,
            requiredEducation,
            skills,
            positionType
        };
    },

    /**
     * 提取岗位名称
     */
    _extractPositionName(text) {
        const positionPatterns = [
            /招聘\s*([^\n\r]+?)\s*(?:岗位|职位|工程师|设计师|经理|主管|专员|专家|架构师)/i,
            /([^\n\r]+?)\s*(?:工程师|设计师|经理|主管|专员|专家|架构师)/i
        ];

        for (const pattern of positionPatterns) {
            const match = text.match(pattern);
            if (match) {
                const name = match[1].trim();
                if (name.length > 0 && name.length < 20) {
                    return name;
                }
            }
        }
        return '目标岗位';
    },

    /**
     * 提取要求的工作年限
     */
    _extractRequiredYears(text) {
        const patterns = [
            /(\d+)\s*[-~至]\s*(\d+)\s*年/i,
            /(\d+)\s*年(?:以上|以上)/i,
            /要求\s*(\d+)\s*年/i,
            /(\d+)\s*年(?:经验)?/i
        ];

        for (const pattern of patterns) {
            const match = text.match(pattern);
            if (match) {
                if (match[2]) {
                    return Math.round((parseInt(match[1]) + parseInt(match[2])) / 2);
                }
                return parseInt(match[1]);
            }
        }
        return 3;
    },

    /**
     * 提取要求的学历
     */
    _extractRequiredEducation(text) {
        if (/博士/i.test(text)) return '博士';
        if (/硕士|研究生/i.test(text)) return '硕士';
        if (/本科/i.test(text)) return '本科';
        if (/大专|专科/i.test(text)) return '大专';
        return '本科';
    },

    /**
     * 提取技能要求
     */
    _extractSkills(lowerText) {
        const skills = [];
        const allSkills = [
            'java', 'python', 'javascript', 'js', 'typescript', 'ts', 'c++', 'c#', 'go', 'golang',
            'vue', 'react', 'angular', 'node.js', 'nodejs', 'spring', 'springboot', 'spring boot',
            'django', 'flask', 'mybatis', 'mysql', 'redis', 'mongodb', 'oracle', 'postgresql',
            'docker', 'kubernetes', 'k8s', 'git', 'linux', '微服务', '大模型', 'llm', 'transformer',
            'langchain', 'rag', '机器学习', '深度学习', 'tensorflow', 'pytorch', 'nlp', '计算机视觉',
            'html', 'css', 'webpack', 'vite', '小程序', 'uniapp', 'sql', 'excel', 'tableau',
            'power bi', 'hive', 'spark', 'hadoop', '产品经理', 'pm', 'prd', 'axure', '墨刀',
            'ui设计', 'ux设计', '交互设计', 'figma', 'sketch', 'photoshop', 'ps', 'ai',
            '测试', '自动化测试', '接口测试', 'selenium', 'appium', 'jmeter', 'postman',
            '运维', 'devops', 'jenkins', 'nginx', '负载均衡', '高可用', '阿里云', '腾讯云', 'aws',
            '云原生', '高并发', '分布式', '消息队列', 'kafka', 'rabbitmq', 'elasticsearch', 'es'
        ];

        for (const skill of allSkills) {
            if (lowerText.includes(skill.toLowerCase())) {
                if (!skills.includes(skill)) {
                    skills.push(skill);
                }
            }
        }

        return skills.slice(0, 10);
    },

    /**
     * 检测岗位类型
     */
    _detectPositionType(lowerText, skills, positionName) {
        const typeSkills = {
            frontend: ['javascript', 'js', 'typescript', 'ts', 'vue', 'react', 'angular', 'html', 'css', 'webpack', 'vite', '小程序', 'uniapp'],
            backend: ['java', 'spring', 'springboot', 'spring boot', 'python', 'django', 'flask', 'go', 'golang', 'mysql', 'redis', 'mybatis', '微服务'],
            algorithm: ['机器学习', '深度学习', 'tensorflow', 'pytorch', 'nlp', '计算机视觉', '推荐系统', '特征工程', '模型训练', '算法优化'],
            llm: ['大模型', 'llm', 'transformer', 'langchain', 'rag', '向量数据库', '模型微调', 'fine-tune', 'sft', 'lora', '多模态', '多轮对话', 'prompt'],
            data: ['数据分析', '数据挖掘', 'sql', 'python', 'pandas', 'numpy', 'excel', 'tableau', 'power bi', 'hive', 'spark', 'hadoop'],
            product: ['产品经理', 'pm', '需求分析', '原型设计', 'axure', '墨刀', 'prd', 'mrd', '用户研究', '竞品分析'],
            design: ['ui设计', 'ux设计', '交互设计', 'figma', 'sketch', 'photoshop', 'ps', 'ai', '视觉设计', '动效设计'],
            testing: ['测试工程师', '软件测试', '自动化测试', '接口测试', '性能测试', 'selenium', 'appium', 'jmeter', 'postman'],
            operations: ['运维', 'devops', 'kubernetes', 'k8s', 'docker', 'linux', 'jenkins', 'nginx', '负载均衡', '阿里云', '腾讯云', 'aws'],
            management: ['技术经理', '技术总监', '架构师', 'cto', '团队管理', '技术选型', '架构设计', '项目管理']
        };

        const typeKeywords = {
            frontend: ['前端', 'h5', 'web前端', 'web开发', '小程序开发'],
            backend: ['后端', 'java开发', 'python开发', 'go开发', '服务端', 'java工程师'],
            algorithm: ['算法', '算法工程师', '机器学习工程师', 'ml工程师', 'dl工程师'],
            llm: ['大模型', 'llm', 'ai算法', 'nlp', '自然语言处理', 'ai工程师', '人工智能'],
            data: ['数据', '数分', 'bi', '商业分析', '数据分析师'],
            product: ['产品经理', 'pm', '产品设计', '产品专员'],
            design: ['设计', 'ui', 'ux', '交互', '设计师'],
            testing: ['测试', 'qa', '质量', '测试工程师'],
            operations: ['运维', 'devops', 'k8s', '云原生', '运维工程师'],
            management: ['技术经理', '技术总监', '架构师', 'cto']
        };

        let maxScore = 0;
        let detectedType = 'backend';

        for (const [type, typeSkillList] of Object.entries(typeSkills)) {
            let score = 0;
            
            for (const skill of skills) {
                if (typeSkillList.includes(skill.toLowerCase())) {
                    score++;
                }
            }

            const keywords = typeKeywords[type] || [];
            const positionNameLower = (positionName || '').toLowerCase();
            
            for (const keyword of keywords) {
                if (positionNameLower.includes(keyword)) {
                    score += 5;
                }
                if (lowerText.includes(keyword)) {
                    score += 2;
                }
            }

            if (score > maxScore) {
                maxScore = score;
                detectedType = type;
            }
        }

        return {
            type: detectedType,
            confidence: Math.min(95, maxScore * 10)
        };
    },

    /**
     * 更新解析后的字段显示
     */
    updateParsedFields() {
        const fields = this.parseJDFields();
        if (!fields) return;

        this.state.parsedFields = fields;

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

        const positionNameEl = document.getElementById('jd-position-name');
        const experienceRequiredBadgeEl = document.getElementById('jd-experience-required-badge');
        const educationRequiredBadgeEl = document.getElementById('jd-education-required-badge');
        const positionTypeBadgeEl = document.getElementById('jd-position-type-badge');
        const skillsTagsEl = document.getElementById('jd-skills-tags');

        if (positionNameEl) {
            positionNameEl.textContent = fields.positionName;
        }

        if (experienceRequiredBadgeEl) {
            experienceRequiredBadgeEl.innerHTML = `<i class="fas fa-clock mr-1"></i>要求${fields.requiredYears}年`;
        }

        if (educationRequiredBadgeEl) {
            educationRequiredBadgeEl.innerHTML = `<i class="fas fa-graduation-cap mr-1"></i>${fields.requiredEducation}及以上`;
        }

        if (positionTypeBadgeEl && fields.positionType) {
            const typeName = positionTypes[fields.positionType.type] || '后端开发';
            positionTypeBadgeEl.innerHTML = `<i class="fas fa-tag mr-1"></i>${typeName}`;
        }

        if (skillsTagsEl && fields.skills && fields.skills.length > 0) {
            skillsTagsEl.innerHTML = fields.skills.map(skill => 
                `<span class="inline-flex items-center px-2 py-0.5 rounded text-xs bg-white text-green-600 border border-green-200">${skill}</span>`
            ).join('');
        }
    },

    /**
     * 显示预览
     */
    async showPreview() {
        const uploadArea = document.getElementById('jd-upload-area');
        const textInputArea = document.getElementById('jd-text-input-area');
        const parsingState = document.getElementById('jd-parsing-state');
        const preview = document.getElementById('jd-preview');
        
        if (uploadArea) uploadArea.classList.add('hidden');
        if (textInputArea) textInputArea.classList.add('hidden');
        if (preview) preview.classList.add('hidden');

        this.showParsingState('正在解析岗位要求关键字段...');
        
        await this._delay(800);
        
        this.updateParsedFields();
        
        this.hideParsingState();
        
        if (preview) preview.classList.remove('hidden');

        const filenameEl = document.getElementById('jd-filename');
        const sizeEl = document.getElementById('jd-size');

        if (filenameEl) filenameEl.textContent = this.state.fileName;
        if (sizeEl) sizeEl.textContent = Helpers.formatFileSize(this.state.fileSize);
    },

    /**
     * 延迟函数
     */
    _delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    /**
     * 清空JD
     */
    clearJD() {
        this.state.jdText = '';
        this.state.jdFile = null;
        this.state.fileName = '';
        this.state.fileSize = 0;
        this.state.isValid = false;

        // 重置UI
        const uploadArea = document.getElementById('jd-upload-area');
        const textInputArea = document.getElementById('jd-text-input-area');
        const preview = document.getElementById('jd-preview');
        const textarea = document.getElementById('jd-textarea');
        const fileInput = document.getElementById('jd-file-input');

        if (uploadArea) uploadArea.classList.remove('hidden');
        if (textInputArea) textInputArea.classList.add('hidden');
        if (preview) preview.classList.add('hidden');
        if (textarea) textarea.value = '';
        if (fileInput) fileInput.value = '';

        // 通知主控制器
        MainController.onJDCleared();
    },

    /**
     * 验证输入
     */
    validateInput() {
        const textarea = document.getElementById('jd-textarea');
        if (!textarea) return false;

        const text = textarea.value.trim();
        this.state.isValid = text.length >= 30;

        return this.state.isValid;
    },

    /**
     * 获取JD文本
     * @returns {string} JD文本内容
     */
    getJDText() {
        // 如果是文件，优先尝试读取文本
        if (this.state.jdText) {
            return this.state.jdText;
        }
        
        // 作为后备，返回文件名
        return this.state.fileName || '';
    },

    /**
     * 检查是否有有效的JD
     * @returns {boolean} 是否有效
     */
    hasValidJD() {
        return this.state.isValid;
    },

    /**
     * 设置JD数据（用于加载历史记录）
     * @param {Object} data - JD数据
     */
    setJDData(data) {
        if (data.text) {
            this.state.jdText = data.text;
        }
        if (data.fileName) {
            this.state.fileName = data.fileName;
        }
        if (data.fileSize) {
            this.state.fileSize = data.fileSize;
        }
        this.state.isValid = true;
        
        this.showPreview();
    }
};

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = JDPanel;
}
