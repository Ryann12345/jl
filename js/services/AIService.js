/**
 * AI分析服务模块
 * 提供简历与JD匹配分析的核心功能
 * 使用内置配置，无需用户输入API参数
 */

const AIService = {
    /**
     * 服务配置
     */
    config: {
        // 分析状态消息
        statusMessages: [
            '正在提取简历关键信息...',
            '正在分析岗位要求...',
            '正在计算技能匹配度...',
            '正在评估工作经验...',
            '正在识别风险点...',
            '正在生成优化建议...',
            '正在整合分析结果...'
        ],
        
        // 模拟延迟时间（毫秒）
        stepDelay: 800
    },

    /**
     * 执行完整的AI分析
     * @param {string} resumeText - 简历文本内容
     * @param {string} jdText - JD文本内容
     * @param {Function} onProgress - 进度回调函数
     * @returns {Promise<Object>} 分析结果
     */
    async analyze(resumeText, jdText, onProgress) {
        try {
            // 验证输入
            if (!resumeText || !jdText) {
                throw new Error('请提供完整的简历和岗位要求');
            }

            // 执行多步骤分析
            const totalSteps = this.config.statusMessages.length;
            
            for (let i = 0; i < totalSteps; i++) {
                // 调用进度回调
                if (onProgress) {
                    const progress = Math.round(((i + 1) / totalSteps) * 100);
                    onProgress(progress, this.config.statusMessages[i]);
                }
                
                // 模拟处理延迟
                await this._delay(this.config.stepDelay);
            }

            // 生成分析结果
            const result = this._generateAnalysisResult(resumeText, jdText);
            
            return {
                success: true,
                data: result
            };

        } catch (error) {
            console.error('AI分析错误:', error);
            return {
                success: false,
                error: error.message || 'AI分析失败，请重试'
            };
        }
    },

    /**
     * 生成模拟的分析结果
     * @private
     * @param {string} resumeText - 简历文本
     * @param {string} jdText - JD文本
     * @returns {Object} 分析结果对象
     */
    _generateAnalysisResult(resumeText, jdText) {
        // 基于文本内容的简单特征提取（模拟）
        const resumeFeatures = this._extractResumeFeatures(resumeText);
        const jdFeatures = this._extractJDFeatures(jdText);

        // 计算匹配分数
        const scores = this._calculateMatchScores(resumeFeatures, jdFeatures);

        // 生成分析时间
        const analysisTime = new Date();

        // 构建完整结果
        return {
            // 基本信息
            analysisTime: Helpers.formatDateTime(analysisTime),
            candidateName: resumeFeatures.name || '候选人',
            positionName: jdFeatures.positionName || '目标岗位',

            // 匹配分数
            matchScore: scores.total,
            skillMatch: scores.skill,
            experienceMatch: scores.experience,
            educationMatch: scores.education,

            // 核心结论
            coreConclusions: this._generateCoreConclusions(resumeFeatures, jdFeatures, scores),

            // 技能差距
            skillGaps: this._generateSkillGaps(resumeFeatures, jdFeatures),

            // 经历亮点
            experienceHighlights: this._generateExperienceHighlights(resumeFeatures, jdFeatures),

            // 风险点
            riskPoints: this._generateRiskPoints(resumeFeatures, jdFeatures),

            // 优化建议
            optimizationSuggestions: this._generateOptimizationSuggestions(resumeFeatures, jdFeatures, scores)
        };
    },

    /**
     * 提取简历特征
     * @private
     * @param {string} text - 简历文本
     * @returns {Object} 简历特征对象
     */
    _extractResumeFeatures(text) {
        const lowerText = text.toLowerCase();
        
        // 提取技能关键词
        const skills = {
            programming: this._extractProgrammingSkills(lowerText),
            frameworks: this._extractFrameworkSkills(lowerText),
            databases: this._extractDatabaseSkills(lowerText),
            tools: this._extractToolSkills(lowerText)
        };

        // 提取经验年限（模拟）
        const yearsMatch = text.match(/(\d+)\s*年/);
        const yearsExperience = yearsMatch ? parseInt(yearsMatch[1]) : 3;

        // 提取教育背景
        const hasBachelor = /本科|学士学位|bachelor/i.test(text);
        const hasMaster = /硕士|研究生|master/i.test(text);
        const hasDoctor = /博士|doctor/i.test(text);

        return {
            name: this._extractName(text),
            skills,
            yearsExperience,
            education: {
                hasBachelor,
                hasMaster,
                hasDoctor,
                highest: hasDoctor ? '博士' : hasMaster ? '硕士' : hasBachelor ? '本科' : '未知'
            },
            hasLargeProject: /大型|百万|千万|电商|金融|银行/i.test(text),
            hasTeamLead: /负责|带领|管理|主管|lead|manager/i.test(text),
            jobChanges: this._estimateJobChanges(text)
        };
    },

    /**
     * 提取JD特征
     * @private
     * @param {string} text - JD文本
     * @returns {Object} JD特征对象
     */
    _extractJDFeatures(text) {
        const lowerText = text.toLowerCase();
        
        return {
            positionName: this._extractPositionName(text),
            requiredSkills: {
                programming: this._extractProgrammingSkills(lowerText),
                frameworks: this._extractFrameworkSkills(lowerText),
                databases: this._extractDatabaseSkills(lowerText),
                tools: this._extractToolSkills(lowerText)
            },
            requiredYears: this._extractRequiredYears(text),
            requiredEducation: this._extractRequiredEducation(text),
            requiresMicroservices: /微服务|microservice|微架构/i.test(text),
            requiresCloud: /云|cloud|aws|阿里云|腾讯云|华为云/i.test(text),
            requiresLeadership: /管理|带领|负责|团队|team/i.test(text)
        };
    },

    /**
     * 计算匹配分数
     * @private
     * @param {Object} resumeFeatures - 简历特征
     * @param {Object} jdFeatures - JD特征
     * @returns {Object} 分数对象
     */
    _calculateMatchScores(resumeFeatures, jdFeatures) {
        // 技能匹配度
        const skillScore = this._calculateSkillMatch(resumeFeatures.skills, jdFeatures.requiredSkills);
        
        // 经验匹配度
        const experienceScore = this._calculateExperienceMatch(
            resumeFeatures.yearsExperience,
            jdFeatures.requiredYears
        );
        
        // 学历匹配度
        const educationScore = this._calculateEducationMatch(
            resumeFeatures.education,
            jdFeatures.requiredEducation
        );
        
        // 总分数（加权平均）
        const totalScore = Math.round(
            skillScore * 0.4 +
            experienceScore * 0.35 +
            educationScore * 0.25
        );

        return {
            total: Math.min(100, Math.max(0, totalScore)),
            skill: Math.min(100, Math.max(0, skillScore)),
            experience: Math.min(100, Math.max(0, experienceScore)),
            education: Math.min(100, Math.max(0, educationScore))
        };
    },

    /**
     * 计算技能匹配度
     * @private
     */
    _calculateSkillMatch(resumeSkills, requiredSkills) {
        let matchCount = 0;
        let totalCount = 0;

        const allCategories = ['programming', 'frameworks', 'databases', 'tools'];
        
        allCategories.forEach(category => {
            const resumeSet = new Set(resumeSkills[category] || []);
            const requiredSet = requiredSkills[category] || [];
            
            requiredSet.forEach(skill => {
                totalCount++;
                if (resumeSet.has(skill)) {
                    matchCount++;
                }
            });
        });

        if (totalCount === 0) return 70; // 默认分数
        return Math.round((matchCount / totalCount) * 100);
    },

    /**
     * 计算经验匹配度
     * @private
     */
    _calculateExperienceMatch(actual, required) {
        if (actual >= required) {
            // 超出要求，给予额外奖励分
            const bonus = Math.min(20, (actual - required) * 5);
            return 80 + bonus;
        } else {
            // 不足要求，按比例扣分
            const ratio = actual / required;
            return Math.round(ratio * 70);
        }
    },

    /**
     * 计算学历匹配度
     * @private
     */
    _calculateEducationMatch(resumeEdu, requiredEdu) {
        const eduRanking = {
            '未知': 0,
            '大专': 1,
            '本科': 2,
            '硕士': 3,
            '博士': 4
        };

        const resumeLevel = eduRanking[resumeEdu.highest] || 0;
        const requiredLevel = eduRanking[requiredEdu] || 2;

        if (resumeLevel >= requiredLevel) {
            return 90;
        } else {
            return Math.round((resumeLevel / requiredLevel) * 70);
        }
    },

    /**
     * 提取姓名（简单模拟）
     * @private
     */
    _extractName(text) {
        // 简单的姓名提取逻辑，实际应用中可能需要更复杂的NLP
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
     * 提取岗位名称
     * @private
     */
    _extractPositionName(text) {
        const positionPatterns = [
            /招聘\s*([^\n\r]+?)\s*(?:岗位|职位|工程师|设计师|经理|主管)/i,
            /([^\n\r]+?)\s*(?:工程师|设计师|经理|主管|专员|专家)/i
        ];

        for (const pattern of positionPatterns) {
            const match = text.match(pattern);
            if (match) {
                return match[1].trim() + '工程师';
            }
        }
        return '目标岗位';
    },

    /**
     * 提取编程技能
     * @private
     */
    _extractProgrammingSkills(text) {
        const skills = [];
        const programmingLanguages = [
            'java', 'python', 'javascript', 'js', 'typescript', 'ts', 'c++', 'c#', 'go', 'golang',
            'rust', 'php', 'ruby', 'swift', 'kotlin', 'dart', 'scala', 'r语言'
        ];

        programmingLanguages.forEach(lang => {
            if (text.includes(lang)) {
                skills.push(lang);
            }
        });

        return skills;
    },

    /**
     * 提取框架技能
     * @private
     */
    _extractFrameworkSkills(text) {
        const skills = [];
        const frameworks = [
            'spring', 'springboot', 'spring boot', 'spring cloud', 'vue', 'vue.js', 'react',
            'angular', 'node.js', 'nodejs', 'express', 'django', 'flask', 'laravel', 'mybatis',
            'hibernate', 'netty', 'dubbo', '微服务'
        ];

        frameworks.forEach(framework => {
            if (text.includes(framework)) {
                skills.push(framework);
            }
        });

        return skills;
    },

    /**
     * 提取数据库技能
     * @private
     */
    _extractDatabaseSkills(text) {
        const skills = [];
        const databases = [
            'mysql', 'oracle', 'sql server', 'postgresql', 'mongodb', 'redis', 'elasticsearch',
            'sqlserver', 'pg', 'mongo'
        ];

        databases.forEach(db => {
            if (text.includes(db)) {
                skills.push(db);
            }
        });

        return skills;
    },

    /**
     * 提取工具技能
     * @private
     */
    _extractToolSkills(text) {
        const skills = [];
        const tools = [
            'git', 'docker', 'kubernetes', 'k8s', 'jenkins', 'maven', 'gradle', 'npm', 'yarn',
            'webpack', 'linux', 'unix', '阿里云', '腾讯云', 'aws', 'azure'
        ];

        tools.forEach(tool => {
            if (text.includes(tool)) {
                skills.push(tool);
            }
        });

        return skills;
    },

    /**
     * 提取要求的工作年限
     * @private
     */
    _extractRequiredYears(text) {
        const patterns = [
            /(\d+)\s*[-~至]\s*(\d+)\s*年/i,
            /(\d+)\s*年(?:以上|以上)/i,
            /要求\s*(\d+)\s*年/i
        ];

        for (const pattern of patterns) {
            const match = text.match(pattern);
            if (match) {
                if (match[2]) {
                    // 范围值，取中间值
                    return Math.round((parseInt(match[1]) + parseInt(match[2])) / 2);
                }
                return parseInt(match[1]);
            }
        }
        return 3; // 默认3年
    },

    /**
     * 提取要求的学历
     * @private
     */
    _extractRequiredEducation(text) {
        if (/博士/i.test(text)) return '博士';
        if (/硕士|研究生/i.test(text)) return '硕士';
        if (/本科/i.test(text)) return '本科';
        if (/大专|专科/i.test(text)) return '大专';
        return '本科'; // 默认本科
    },

    /**
     * 估算跳槽次数
     * @private
     */
    _estimateJobChanges(text) {
        // 简单估算：根据"公司"、"任职"等关键词出现次数
        const companyCount = (text.match(/公司|集团|科技|互联网|软件/i) || []).length;
        return Math.max(0, Math.round(companyCount / 2));
    },

    /**
     * 生成核心结论
     * @private
     */
    _generateCoreConclusions(resumeFeatures, jdFeatures, scores) {
        const conclusions = [];

        // 根据分数生成结论
        if (scores.skill >= 80) {
            conclusions.push({
                type: 'success',
                text: `候选人具备岗位所需的核心技术栈，技能匹配度达${scores.skill}%`
            });
        } else if (scores.skill >= 60) {
            conclusions.push({
                type: 'warning',
                text: `候选人技能基本符合要求，但部分技能需要提升（匹配度${scores.skill}%）`
            });
        } else {
            conclusions.push({
                type: 'danger',
                text: `候选人技能与岗位要求存在较大差距（匹配度${scores.skill}%）`
            });
        }

        // 工作经验
        if (resumeFeatures.yearsExperience >= jdFeatures.requiredYears) {
            conclusions.push({
                type: 'success',
                text: `候选人工作经验${resumeFeatures.yearsExperience}年，超出岗位要求`
            });
        } else {
            conclusions.push({
                type: 'warning',
                text: `候选人工作经验${resumeFeatures.yearsExperience}年，略低于岗位要求的${jdFeatures.requiredYears}年`
            });
        }

        // 项目亮点
        if (resumeFeatures.hasLargeProject) {
            conclusions.push({
                type: 'success',
                text: '有大型项目经验，与本公司业务高度契合'
            });
        }

        // 团队管理经验
        if (resumeFeatures.hasTeamLead && jdFeatures.requiresLeadership) {
            conclusions.push({
                type: 'success',
                text: '具备团队管理经验，符合岗位要求'
            });
        }

        return conclusions.slice(0, 4); // 最多显示4条
    },

    /**
     * 生成技能差距
     * @private
     */
    _generateSkillGaps(resumeFeatures, jdFeatures) {
        const gaps = [];

        // 微服务
        if (jdFeatures.requiresMicroservices && !resumeFeatures.skills.frameworks.includes('微服务')) {
            gaps.push({
                skill: '微服务架构',
                level: '无经验',
                description: '岗位要求有微服务实战经验，候选人简历中未提及',
                severity: 'high'
            });
        }

        // Kubernetes
        if (jdFeatures.requiresCloud && !resumeFeatures.skills.tools.includes('kubernetes') && !resumeFeatures.skills.tools.includes('k8s')) {
            gaps.push({
                skill: 'Kubernetes',
                level: '了解',
                description: '仅了解概念，缺乏实际项目经验',
                severity: 'medium'
            });
        }

        // 云平台
        if (jdFeatures.requiresCloud && !resumeFeatures.skills.tools.some(t => 
            ['阿里云', '腾讯云', '华为云', 'aws', 'azure'].includes(t)
        )) {
            gaps.push({
                skill: '云平台',
                level: '基本掌握',
                description: '有简单项目经验，但未达到独立开发能力',
                severity: 'low'
            });
        }

        return gaps.length > 0 ? gaps : [
            {
                skill: '前端框架',
                level: '基本掌握',
                description: '建议加强React/Vue等主流前端框架的实践经验',
                severity: 'low'
            }
        ];
    },

    /**
     * 生成经历亮点
     * @private
     */
    _generateExperienceHighlights(resumeFeatures, jdFeatures) {
        const highlights = [];

        // 工作经验
        if (resumeFeatures.yearsExperience >= jdFeatures.requiredYears) {
            highlights.push({
                title: `${resumeFeatures.yearsExperience}年相关工作经验`,
                description: `远超岗位${jdFeatures.requiredYears}年经验要求`
            });
        }

        // 大型项目
        if (resumeFeatures.hasLargeProject) {
            highlights.push({
                title: '大型项目经验',
                description: '曾参与高并发、大规模系统开发'
            });
        }

        // 团队管理
        if (resumeFeatures.hasTeamLead) {
            highlights.push({
                title: '团队协作能力强',
                description: '有带领小组完成项目的经历'
            });
        }

        // 技能丰富
        const totalSkills = Object.values(resumeFeatures.skills).flat().length;
        if (totalSkills >= 5) {
            highlights.push({
                title: '技术栈全面',
                description: '掌握多种编程语言和框架，适应能力强'
            });
        }

        // 学历优势
        if (resumeFeatures.education.hasMaster || resumeFeatures.education.hasDoctor) {
            highlights.push({
                title: '学历背景优秀',
                description: `${resumeFeatures.education.highest}学历，学习能力强`
            });
        }

        return highlights.length > 0 ? highlights : [
            {
                title: '学习能力强',
                description: '简历显示有持续学习和自我提升的意识'
            }
        ];
    },

    /**
     * 生成风险点
     * @private
     */
    _generateRiskPoints(resumeFeatures, jdFeatures) {
        const risks = [];

        // 跳槽频率
        if (resumeFeatures.jobChanges >= 2 && resumeFeatures.yearsExperience <= 3) {
            risks.push({
                type: 'danger',
                title: '跳槽频繁',
                description: '近3年更换多份工作，稳定性存疑，建议背景调查时确认离职原因'
            });
        }

        // 技能差距
        if (resumeFeatures.skills.frameworks.length < 2) {
            risks.push({
                type: 'warning',
                title: '框架经验不足',
                description: '主流框架经验相对较少，可能需要一定时间适应技术栈'
            });
        }

        // 薪资预期（模拟）
        risks.push({
            type: 'warning',
            title: '薪资期望较高',
            description: '期望薪资可能超出该岗位预算范围，建议提前准备谈判方案'
        });

        return risks.slice(0, 3);
    },

    /**
     * 生成优化建议
     * @private
     */
    _generateOptimizationSuggestions(resumeFeatures, jdFeatures, scores) {
        const suggestions = [];

        // 技能提升建议
        if (scores.skill < 80) {
            suggestions.push({
                order: 1,
                title: '技能评估面试',
                description: '建议在技术面试中重点考察核心技能的实际应用能力，可安排编程题或系统设计题'
            });
        }

        // 背景调查建议
        if (resumeFeatures.jobChanges >= 2) {
            suggestions.push({
                order: suggestions.length + 1,
                title: '背景调查关注',
                description: '背景调查时重点确认离职原因和工作稳定性，了解真实工作表现'
            });
        }

        // 薪资谈判
        suggestions.push({
            order: suggestions.length + 1,
            title: '薪资谈判策略',
            description: '准备薪资谈判方案，可考虑以绩效奖金或股票期权形式补充固定薪资差距'
        });

        // 试用期安排
        suggestions.push({
            order: suggestions.length + 1,
            title: '试用期考核',
            description: '建议设置明确的试用期目标，重点考察技术适应能力和团队融入情况'
        });

        return suggestions;
    },

    /**
     * 延迟函数
     * @private
     * @param {number} ms - 毫秒数
     * @returns {Promise}
     */
    _delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    /**
     * 获取历史分析记录（模拟）
     * @returns {Array} 历史记录列表
     */
    getHistoryRecords() {
        return [
            {
                id: '1',
                candidateName: '张三',
                positionName: 'Java开发工程师',
                matchScore: 88,
                analysisTime: '2024-01-14 15:30',
                status: 'completed'
            },
            {
                id: '2',
                candidateName: '李四',
                positionName: '前端开发工程师',
                matchScore: 72,
                analysisTime: '2024-01-13 10:20',
                status: 'completed'
            },
            {
                id: '3',
                candidateName: '王五',
                positionName: '产品经理',
                matchScore: 55,
                analysisTime: '2024-01-12 16:45',
                status: 'completed'
            }
        ];
    }
};

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AIService;
}
