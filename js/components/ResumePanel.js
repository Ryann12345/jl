/**
 * 简历输入面板组件
 * 负责简历的上传、导入和预览
 */

const ResumePanel = {
    /**
     * 组件状态
     */
    state: {
        resumeText: '',
        resumeFile: null,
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
        const template = document.getElementById('left-panel-template');
        if (!template) {
            console.error('Left panel template not found');
            return;
        }

        const leftPanel = document.getElementById('left-panel');
        if (!leftPanel) {
            console.error('Left panel container not found');
            return;
        }

        // 克隆模板内容
        const content = template.content.cloneNode(true);
        
        // 清空容器并添加新内容
        leftPanel.innerHTML = '';
        leftPanel.appendChild(content);
    },

    /**
     * 绑定事件
     */
    bindEvents() {
        // 监听文件输入
        const fileInput = document.getElementById('resume-file-input');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                this.handleResumeUpload(e);
            });
        }

        // 监听文本输入
        const textarea = document.getElementById('resume-textarea');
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
        const uploadArea = document.getElementById('resume-upload-area');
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
    showResumeUpload() {
        this.state.isUploadMode = true;
        
        const uploadArea = document.getElementById('resume-upload-area');
        const textInputArea = document.getElementById('resume-text-input-area');
        
        if (uploadArea) uploadArea.classList.remove('hidden');
        if (textInputArea) textInputArea.classList.add('hidden');
    },

    /**
     * 显示文本输入模式
     */
    showResumeTextInput() {
        this.state.isUploadMode = false;
        
        const uploadArea = document.getElementById('resume-upload-area');
        const textInputArea = document.getElementById('resume-text-input-area');
        
        if (uploadArea) uploadArea.classList.add('hidden');
        if (textInputArea) textInputArea.classList.remove('hidden');
        
        // 聚焦文本框
        const textarea = document.getElementById('resume-textarea');
        if (textarea) textarea.focus();
    },

    /**
     * 处理简历上传
     * @param {Event} event - 文件选择事件
     */
    handleResumeUpload(event) {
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
        this.state.resumeFile = file;
        this.state.fileName = file.name;
        this.state.fileSize = file.size;
        this.state.isValid = true;

        // 读取文件内容（对于文本文件）
        if (file.type === 'text/plain' || extension === 'txt') {
            this.readTextFile(file);
        } else {
            // 对于 PDF/Word，暂时使用文件名作为预览
            this.state.resumeText = `简历文件：${file.name}`;
            this.showPreview();
        }

        // 通知主控制器
        MainController.onResumeLoaded();
    },

    /**
     * 读取文本文件
     * @param {File} file - 文件对象
     */
    readTextFile(file) {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            this.state.resumeText = e.target.result;
            this.showPreview();
        };

        reader.onerror = () => {
            Helpers.showToast('文件读取失败', 'error');
        };

        reader.readAsText(file, 'UTF-8');
    },

    /**
     * 导入文本简历
     */
    importResumeText() {
        const textarea = document.getElementById('resume-textarea');
        if (!textarea) return;

        const text = textarea.value.trim();
        
        if (!text) {
            Helpers.showToast('请输入简历内容', 'warning');
            return;
        }

        // 验证文本长度
        if (text.length < 50) {
            Helpers.showToast('简历内容过短，请提供更详细的信息', 'warning');
            return;
        }

        this.state.resumeText = text;
        this.state.fileName = '手动输入简历';
        this.state.fileSize = new Blob([text]).size;
        this.state.isValid = true;

        this.showPreview();
        MainController.onResumeLoaded();
        
        Helpers.showToast('简历导入成功', 'success');
    },

    /**
     * 显示解析状态
     * @param {string} status - 解析状态消息
     */
    showParsingState(status = '正在解析简历...') {
        const uploadArea = document.getElementById('resume-upload-area');
        const textInputArea = document.getElementById('resume-text-input-area');
        const parsingState = document.getElementById('resume-parsing-state');
        const preview = document.getElementById('resume-preview');
        
        if (uploadArea) uploadArea.classList.add('hidden');
        if (textInputArea) textInputArea.classList.add('hidden');
        if (preview) preview.classList.add('hidden');
        if (parsingState) parsingState.classList.remove('hidden');

        const statusEl = document.getElementById('resume-parsing-status');
        if (statusEl) statusEl.textContent = status;
    },

    /**
     * 隐藏解析状态
     */
    hideParsingState() {
        const parsingState = document.getElementById('resume-parsing-state');
        if (parsingState) parsingState.classList.add('hidden');
    },

    /**
     * 解析简历内容，提取关键字段
     */
    parseResumeFields() {
        if (!this.state.resumeText || this.state.resumeText.length < 10) {
            return null;
        }

        const text = this.state.resumeText;
        const lowerText = text.toLowerCase();

        const name = this._extractName(text);
        const yearsExperience = this._extractYearsExperience(text);
        const education = this._extractEducation(text);
        const skills = this._extractSkills(lowerText);
        const positionType = this._detectPositionType(lowerText, skills);

        return {
            name,
            yearsExperience,
            education,
            skills,
            positionType
        };
    },

    /**
     * 提取姓名
     */
    _extractName(text) {
        const lines = text.split('\n').filter(line => line.trim().length > 0);
        if (lines.length > 0) {
            const firstLine = lines[0].trim();
            if (firstLine.length <= 5 && !firstLine.includes('@') && !firstLine.includes('.')) {
                return firstLine;
            }
        }
        return '候选人';
    },

    /**
     * 提取工作年限
     */
    _extractYearsExperience(text) {
        const patterns = [
            /(\d+)\s*年(?:工作)?经验/,
            /(\d+)\s*年(?:以上)/,
            /(\d+)\s*年(?:开发)?/,
            /工作\s*(\d+)\s*年/
        ];

        for (const pattern of patterns) {
            const match = text.match(pattern);
            if (match) {
                return parseInt(match[1]);
            }
        }

        return 3;
    },

    /**
     * 提取学历
     */
    _extractEducation(text) {
        if (/博士|doctor/i.test(text)) return '博士';
        if (/硕士|研究生|master/i.test(text)) return '硕士';
        if (/本科|学士学位|bachelor/i.test(text)) return '本科';
        if (/大专|专科/i.test(text)) return '大专';
        return '未知';
    },

    /**
     * 提取技能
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
            '运维', 'devops', 'jenkins', 'nginx', '负载均衡', '高可用', '阿里云', '腾讯云', 'aws'
        ];

        for (const skill of allSkills) {
            if (lowerText.includes(skill.toLowerCase())) {
                if (!skills.includes(skill)) {
                    skills.push(skill);
                }
            }
        }

        return skills.slice(0, 8);
    },

    /**
     * 检测岗位类型倾向
     */
    _detectPositionType(lowerText, skills) {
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

        let maxCount = 0;
        let detectedType = 'backend';

        for (const [type, typeSkillList] of Object.entries(typeSkills)) {
            let count = 0;
            for (const skill of skills) {
                if (typeSkillList.includes(skill.toLowerCase())) {
                    count++;
                }
            }
            if (count > maxCount) {
                maxCount = count;
                detectedType = type;
            }
        }

        return {
            type: detectedType,
            confidence: maxCount * 10
        };
    },

    /**
     * 更新解析后的字段显示
     */
    updateParsedFields() {
        const fields = this.parseResumeFields();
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

        const candidateNameEl = document.getElementById('resume-candidate-name');
        const experienceBadgeEl = document.getElementById('resume-experience-badge');
        const educationBadgeEl = document.getElementById('resume-education-badge');
        const positionTypeBadgeEl = document.getElementById('resume-position-type-badge');
        const skillsTagsEl = document.getElementById('resume-skills-tags');

        if (candidateNameEl) {
            candidateNameEl.textContent = fields.name;
        }

        if (experienceBadgeEl) {
            experienceBadgeEl.innerHTML = `<i class="fas fa-briefcase mr-1"></i>${fields.yearsExperience}年经验`;
        }

        if (educationBadgeEl) {
            educationBadgeEl.innerHTML = `<i class="fas fa-graduation-cap mr-1"></i>${fields.education}`;
        }

        if (positionTypeBadgeEl && fields.positionType) {
            const typeName = positionTypes[fields.positionType.type] || '后端开发';
            positionTypeBadgeEl.innerHTML = `<i class="fas fa-tag mr-1"></i>${typeName}`;
        }

        if (skillsTagsEl && fields.skills && fields.skills.length > 0) {
            skillsTagsEl.innerHTML = fields.skills.map(skill => 
                `<span class="inline-flex items-center px-2 py-0.5 rounded text-xs bg-white text-blue-600 border border-blue-200">${skill}</span>`
            ).join('');
        }
    },

    /**
     * 显示预览
     */
    async showPreview() {
        const uploadArea = document.getElementById('resume-upload-area');
        const textInputArea = document.getElementById('resume-text-input-area');
        const parsingState = document.getElementById('resume-parsing-state');
        const preview = document.getElementById('resume-preview');
        
        if (uploadArea) uploadArea.classList.add('hidden');
        if (textInputArea) textInputArea.classList.add('hidden');
        if (preview) preview.classList.add('hidden');

        this.showParsingState('正在解析简历关键字段...');
        
        await this._delay(800);
        
        this.updateParsedFields();
        
        this.hideParsingState();
        
        if (preview) preview.classList.remove('hidden');

        const filenameEl = document.getElementById('resume-filename');
        const sizeEl = document.getElementById('resume-size');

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
     * 清空简历
     */
    clearResume() {
        this.state.resumeText = '';
        this.state.resumeFile = null;
        this.state.fileName = '';
        this.state.fileSize = 0;
        this.state.isValid = false;

        // 重置UI
        const uploadArea = document.getElementById('resume-upload-area');
        const textInputArea = document.getElementById('resume-text-input-area');
        const preview = document.getElementById('resume-preview');
        const textarea = document.getElementById('resume-textarea');
        const fileInput = document.getElementById('resume-file-input');

        if (uploadArea) uploadArea.classList.remove('hidden');
        if (textInputArea) textInputArea.classList.add('hidden');
        if (preview) preview.classList.add('hidden');
        if (textarea) textarea.value = '';
        if (fileInput) fileInput.value = '';

        // 通知主控制器
        MainController.onResumeCleared();
    },

    /**
     * 验证输入
     */
    validateInput() {
        const textarea = document.getElementById('resume-textarea');
        if (!textarea) return;

        const text = textarea.value.trim();
        this.state.isValid = text.length >= 50;

        return this.state.isValid;
    },

    /**
     * 获取简历文本
     * @returns {string} 简历文本内容
     */
    getResumeText() {
        // 如果是文件，优先尝试读取文本
        if (this.state.resumeText) {
            return this.state.resumeText;
        }
        
        // 作为后备，返回文件名
        return this.state.fileName || '';
    },

    /**
     * 检查是否有有效的简历
     * @returns {boolean} 是否有效
     */
    hasValidResume() {
        return this.state.isValid;
    },

    /**
     * 设置简历数据（用于加载历史记录）
     * @param {Object} data - 简历数据
     */
    setResumeData(data) {
        if (data.text) {
            this.state.resumeText = data.text;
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
    module.exports = ResumePanel;
}
