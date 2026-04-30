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
        isValid: false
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
     * 显示预览
     */
    showPreview() {
        const uploadArea = document.getElementById('resume-upload-area');
        const textInputArea = document.getElementById('resume-text-input-area');
        const preview = document.getElementById('resume-preview');
        
        if (uploadArea) uploadArea.classList.add('hidden');
        if (textInputArea) textInputArea.classList.add('hidden');
        if (preview) preview.classList.remove('hidden');

        // 更新预览内容
        const filenameEl = document.getElementById('resume-filename');
        const sizeEl = document.getElementById('resume-size');
        const previewTextEl = document.getElementById('resume-preview-text');

        if (filenameEl) filenameEl.textContent = this.state.fileName;
        if (sizeEl) sizeEl.textContent = Helpers.formatFileSize(this.state.fileSize);
        if (previewTextEl) {
            previewTextEl.textContent = Helpers.truncateText(this.state.resumeText, 150);
        }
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
