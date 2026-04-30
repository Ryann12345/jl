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
     * 显示预览
     */
    showPreview() {
        const uploadArea = document.getElementById('jd-upload-area');
        const textInputArea = document.getElementById('jd-text-input-area');
        const preview = document.getElementById('jd-preview');
        
        if (uploadArea) uploadArea.classList.add('hidden');
        if (textInputArea) textInputArea.classList.add('hidden');
        if (preview) preview.classList.remove('hidden');

        // 更新预览内容
        const filenameEl = document.getElementById('jd-filename');
        const sizeEl = document.getElementById('jd-size');
        const previewTextEl = document.getElementById('jd-preview-text');

        if (filenameEl) filenameEl.textContent = this.state.fileName;
        if (sizeEl) sizeEl.textContent = Helpers.formatFileSize(this.state.fileSize);
        if (previewTextEl) {
            previewTextEl.textContent = Helpers.truncateText(this.state.jdText, 150);
        }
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
