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
        statusMessages: [
            '正在提取简历关键信息...',
            '正在识别岗位类型...',
            '正在分析岗位要求...',
            '正在计算技能匹配度...',
            '正在评估工作经验...',
            '正在识别风险点...',
            '正在生成优化建议...',
            '正在整合分析结果...'
        ],
        stepDelay: 600
    },

    /**
     * 权重配置
     */
    weights: {
        skill: 0.40,
        experience: 0.35,
        education: 0.25
    },

    /**
     * 其他设置
     */
    settings: {
        positionTypeDetection: true,
        strictMode: false
    },

    /**
     * 岗位类型定义和特征词
     */
    positionTypes: {
        frontend: {
            name: '前端开发',
            icon: 'fa-laptop-code',
            color: 'blue',
            keySkills: ['javascript', 'js', 'typescript', 'ts', 'vue', 'react', 'angular', 
                'html', 'css', 'webpack', 'vite', '小程序', 'uniapp', '移动端h5',
                'css3', 'html5', 'es6', 'less', 'sass', 'scss', 'styled-components'],
            requiredSkills: ['javascript', 'vue', 'react'],
            forbiddenSkills: ['java', 'python', 'c++', 'go', 'spring', 'django', 'flask', '微服务']
        },
        backend: {
            name: '后端开发',
            icon: 'fa-server',
            color: 'green',
            keySkills: ['java', 'spring', 'springboot', 'spring boot', 'spring cloud', '微服务',
                'python', 'django', 'flask', 'go', 'golang', 'c++', 'c#',
                'mysql', 'redis', 'mongodb', 'mybatis', 'hibernate', 'dubbo', 'netty'],
            requiredSkills: ['java', 'spring', 'python', 'django', 'flask', 'go', '微服务'],
            forbiddenSkills: ['vue', 'react', 'angular', 'css', 'html']
        },
        algorithm: {
            name: '算法工程师',
            icon: 'fa-brain',
            color: 'purple',
            keySkills: ['机器学习', 'ml', '深度学习', 'dl', '神经网络', 'nlp', '计算机视觉', 'cv',
                '推荐系统', 'tensorflow', 'pytorch', 'keras', 'scikit-learn', 'sklearn',
                '特征工程', '模型训练', '算法优化', '数学建模', '统计分析'],
            requiredSkills: ['机器学习', '深度学习', 'tensorflow', 'pytorch'],
            forbiddenSkills: ['vue', 'react', 'angular', 'spring', '微服务']
        },
        llm: {
            name: '大模型/AI',
            icon: 'fa-robot',
            color: 'pink',
            keySkills: ['大模型', 'llm', 'gpt', 'transformer', 'attention', 'prompt', 'prompt engineering',
                'langchain', 'rag', '向量数据库', 'pinecone', 'milvus', 'qdrant',
                '模型微调', 'fine-tune', 'sft', 'rlhf', 'peft', 'lora',
                '多模态', '多轮对话', '智能客服', '智能助手', 'ai agent'],
            requiredSkills: ['大模型', 'llm', 'transformer', 'langchain', 'rag'],
            forbiddenSkills: ['vue', 'react', 'angular', 'spring', '微服务', 'mysql']
        },
        data: {
            name: '数据分析',
            icon: 'fa-chart-bar',
            color: 'orange',
            keySkills: ['数据分析', '数据挖掘', 'sql', 'python', 'pandas', 'numpy', 'excel', 'tableau',
                'power bi', '数据可视化', '统计分析', 'ab测试', '用户画像',
                'hive', 'spark', 'hadoop', 'flink', '数据仓库'],
            requiredSkills: ['数据分析', 'sql', 'python', 'pandas', 'excel'],
            forbiddenSkills: ['vue', 'react', 'angular', 'spring', '微服务']
        },
        product: {
            name: '产品经理',
            icon: 'fa-cubes',
            color: 'indigo',
            keySkills: ['产品经理', 'pm', '产品设计', '需求分析', '原型设计', 'axure', '墨刀', 'figma',
                '用户研究', '竞品分析', 'prd', 'mrd', 'brd', '产品规划',
                '数据分析', 'ab测试', '用户增长', '商业模式'],
            requiredSkills: ['产品经理', '需求分析', '原型设计', 'axure', 'prd'],
            forbiddenSkills: ['java', 'python', 'vue', 'react', 'spring']
        },
        design: {
            name: '设计师',
            icon: 'fa-palette',
            color: 'pink',
            keySkills: ['ui设计', 'ux设计', '交互设计', '视觉设计', 'figma', 'sketch', 'ps', 'photoshop',
                'ai', 'illustrator', '动效设计', '用户体验', '设计规范',
                '产品设计', '界面设计', 'icon设计', '品牌设计'],
            requiredSkills: ['ui设计', 'ux设计', 'figma', 'sketch', 'photoshop'],
            forbiddenSkills: ['java', 'python', 'vue', 'react', 'spring']
        },
        testing: {
            name: '测试工程师',
            icon: 'fa-vial',
            color: 'yellow',
            keySkills: ['测试工程师', '软件测试', '自动化测试', '接口测试', '性能测试', '功能测试',
                'selenium', 'appium', 'jmeter', 'postman', 'python', 'java',
                '测试用例', '缺陷管理', '测试报告', '敏捷测试', 'devops'],
            requiredSkills: ['测试', '自动化测试', '接口测试'],
            forbiddenSkills: ['vue', 'react', 'angular', 'spring']
        },
        operations: {
            name: '运维/DevOps',
            icon: 'fa-gears',
            color: 'gray',
            keySkills: ['运维', 'devops', 'kubernetes', 'k8s', 'docker', '容器', '云原生',
                'linux', 'shell', 'python', 'jenkins', 'gitlab', 'ci/cd',
                '监控', '告警', '日志', 'nginx', '负载均衡', '高可用',
                '阿里云', '腾讯云', 'aws', 'azure', '云平台'],
            requiredSkills: ['运维', 'docker', 'kubernetes', 'k8s', 'linux'],
            forbiddenSkills: ['vue', 'react', 'angular', 'spring']
        },
        management: {
            name: '技术管理',
            icon: 'fa-users-cog',
            color: 'blue',
            keySkills: ['技术经理', '技术总监', '架构师', 'cto', '团队管理', '技术选型',
                '架构设计', '项目管理', '敏捷开发', 'scrum', 'kanban',
                '技术规划', '技术战略', '团队建设', '绩效管理'],
            requiredSkills: ['技术经理', '技术总监', '架构师', '团队管理'],
            forbiddenSkills: []
        }
    },

    /**
     * 更新权重
     */
    updateWeights(newWeights) {
        if (newWeights.skill !== undefined) this.weights.skill = newWeights.skill;
        if (newWeights.experience !== undefined) this.weights.experience = newWeights.experience;
        if (newWeights.education !== undefined) this.weights.education = newWeights.education;
    },

    /**
     * 更新设置
     */
    updateSettings(newSettings) {
        if (newSettings.positionTypeDetection !== undefined) {
            this.settings.positionTypeDetection = newSettings.positionTypeDetection;
        }
        if (newSettings.strictMode !== undefined) {
            this.settings.strictMode = newSettings.strictMode;
        }
    },

    /**
     * 执行完整的AI分析
     */
    async analyze(resumeText, jdText, onProgress) {
        try {
            if (!resumeText || !jdText) {
                throw new Error('请提供完整的简历和岗位要求');
            }

            const totalSteps = this.config.statusMessages.length;
            
            for (let i = 0; i < totalSteps; i++) {
                if (onProgress) {
                    const progress = Math.round(((i + 1) / totalSteps) * 100);
                    onProgress(progress, this.config.statusMessages[i]);
                }
                await this._delay(this.config.stepDelay);
            }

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
     * 生成分析结果
     */
    _generateAnalysisResult(resumeText, jdText) {
        const resumeFeatures = this._extractResumeFeatures(resumeText);
        const jdFeatures = this._extractJDFeatures(jdText);
        
        let positionType = null;
        let positionTypeConfidence = 0;
        
        if (this.settings.positionTypeDetection) {
            const typeResult = this._detectPositionType(jdText, jdFeatures);
            positionType = typeResult.type;
            positionTypeConfidence = typeResult.confidence;
        }

        const scores = this._calculateMatchScores(resumeFeatures, jdFeatures, positionType);

        const analysisTime = new Date();

        return {
            analysisTime: Helpers.formatDateTime(analysisTime),
            candidateName: resumeFeatures.name || '候选人',
            positionName: jdFeatures.positionName || '目标岗位',
            positionType: positionType,
            positionTypeConfidence: positionTypeConfidence,

            matchScore: scores.total,
            skillMatch: scores.skill,
            experienceMatch: scores.experience,
            educationMatch: scores.education,

            resumeFeatures: resumeFeatures,
            jdFeatures: jdFeatures,

            coreConclusions: this._generateCoreConclusions(resumeFeatures, jdFeatures, scores, positionType),
            skillGaps: this._generateSkillGaps(resumeFeatures, jdFeatures, positionType),
            experienceHighlights: this._generateExperienceHighlights(resumeFeatures, jdFeatures, positionType),
            riskPoints: this._generateRiskPoints(resumeFeatures, jdFeatures, scores, positionType),
            optimizationSuggestions: this._generateOptimizationSuggestions(resumeFeatures, jdFeatures, scores, positionType)
        };
    },

    /**
     * 检测岗位类型
     */
    _detectPositionType(jdText, jdFeatures) {
        const lowerText = jdText.toLowerCase();
        const detectedTypes = [];

        for (const [typeKey, typeInfo] of Object.entries(this.positionTypes)) {
            let score = 0;
            let keySkillCount = 0;
            let forbiddenSkillCount = 0;

            for (const skill of typeInfo.keySkills) {
                const skillLower = skill.toLowerCase();
                if (lowerText.includes(skillLower)) {
                    score += 1;
                    if (typeInfo.requiredSkills.includes(skillLower)) {
                        keySkillCount += 1;
                        score += 2;
                    }
                }
            }

            for (const skill of typeInfo.forbiddenSkills) {
                if (lowerText.includes(skill.toLowerCase())) {
                    forbiddenSkillCount += 1;
                    score -= 1;
                }
            }

            const positionNameLower = (jdFeatures.positionName || '').toLowerCase();
            const typeKeywords = {
                frontend: ['前端', 'h5', 'web前端', 'web开发'],
                backend: ['后端', 'java开发', 'python开发', 'go开发', '服务端'],
                algorithm: ['算法', '算法工程师', '机器学习'],
                llm: ['大模型', 'llm', 'ai算法', 'nlp', '自然语言'],
                data: ['数据', '数分', 'bi', '商业分析'],
                product: ['产品经理', 'pm', '产品设计'],
                design: ['设计', 'ui', 'ux', '交互'],
                testing: ['测试', 'qa', '质量'],
                operations: ['运维', 'devops', 'k8s', '云原生'],
                management: ['技术经理', '技术总监', '架构师', 'cto']
            };

            const keywords = typeKeywords[typeKey] || [];
            for (const keyword of keywords) {
                if (positionNameLower.includes(keyword)) {
                    score += 5;
                }
                if (lowerText.includes(keyword)) {
                    score += 2;
                }
            }

            if (keySkillCount > 0 || score > 0) {
                detectedTypes.push({
                    type: typeKey,
                    score: Math.max(0, score),
                    keySkillCount,
                    forbiddenSkillCount
                });
            }
        }

        detectedTypes.sort((a, b) => b.score - a.score);

        if (detectedTypes.length > 0 && detectedTypes[0].score > 0) {
            const totalScore = detectedTypes.reduce((sum, t) => sum + t.score, 0);
            const confidence = totalScore > 0 ? Math.min(95, Math.round((detectedTypes[0].score / Math.max(totalScore, 1)) * 100)) : 0;
            
            return {
                type: detectedTypes[0].type,
                confidence: confidence,
                candidates: detectedTypes.slice(0, 3)
            };
        }

        return {
            type: 'backend',
            confidence: 50,
            candidates: []
        };
    },

    /**
     * 提取简历特征
     */
    _extractResumeFeatures(text) {
        const lowerText = text.toLowerCase();
        
        const skills = {
            programming: this._extractProgrammingSkills(lowerText),
            frameworks: this._extractFrameworkSkills(lowerText),
            databases: this._extractDatabaseSkills(lowerText),
            tools: this._extractToolSkills(lowerText)
        };

        const yearsMatch = text.match(/(\d+)\s*年/);
        const yearsExperience = yearsMatch ? parseInt(yearsMatch[1]) : 3;

        const hasBachelor = /本科|学士学位|bachelor/i.test(text);
        const hasMaster = /硕士|研究生|master/i.test(text);
        const hasDoctor = /博士|doctor/i.test(text);

        const detectedType = this._detectResumePositionType(lowerText, skills);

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
            jobChanges: this._estimateJobChanges(text),
            detectedType: detectedType,
            rawText: text
        };
    },

    /**
     * 检测简历中的岗位类型倾向
     */
    _detectResumePositionType(lowerText, skills) {
        let detectedType = null;
        let score = 0;

        const allSkills = [
            ...skills.programming,
            ...skills.frameworks,
            ...skills.databases,
            ...skills.tools
        ];

        const frontendSkills = ['javascript', 'js', 'typescript', 'ts', 'vue', 'react', 'angular', 'html', 'css', 'webpack', 'vite'];
        const backendSkills = ['java', 'spring', 'springboot', 'spring boot', 'spring cloud', '微服务', 'python', 'django', 'flask', 'go', 'golang', 'mysql', 'redis', 'mybatis'];
        const algorithmSkills = ['机器学习', '深度学习', 'tensorflow', 'pytorch', 'nlp', '计算机视觉'];
        const llmSkills = ['大模型', 'llm', 'transformer', 'langchain', 'rag'];

        let frontendCount = 0;
        let backendCount = 0;
        let algorithmCount = 0;
        let llmCount = 0;

        for (const skill of allSkills) {
            if (frontendSkills.includes(skill.toLowerCase())) frontendCount++;
            if (backendSkills.includes(skill.toLowerCase())) backendCount++;
            if (algorithmSkills.includes(skill.toLowerCase())) algorithmCount++;
            if (llmSkills.includes(skill.toLowerCase())) llmCount++;
        }

        if (llmCount >= 2 || algorithmCount >= 3) {
            detectedType = llmCount >= algorithmCount ? 'llm' : 'algorithm';
            score = Math.max(llmCount, algorithmCount) * 10;
        } else if (frontendCount > backendCount && frontendCount >= 2) {
            detectedType = 'frontend';
            score = frontendCount * 10;
        } else if (backendCount > frontendCount && backendCount >= 2) {
            detectedType = 'backend';
            score = backendCount * 10;
        } else {
            detectedType = 'backend';
            score = 30;
        }

        return {
            type: detectedType,
            score: score,
            frontendCount,
            backendCount,
            algorithmCount,
            llmCount
        };
    },

    /**
     * 提取JD特征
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
            requiresLeadership: /管理|带领|负责|团队|team/i.test(text),
            rawText: text
        };
    },

    /**
     * 计算匹配分数
     */
    _calculateMatchScores(resumeFeatures, jdFeatures, positionType) {
        const positionTypeInfo = this.positionTypes[positionType] || this.positionTypes.backend;
        
        const skillScore = this._calculateSkillMatch(resumeFeatures.skills, jdFeatures.requiredSkills, positionType, positionTypeInfo, resumeFeatures);
        const experienceScore = this._calculateExperienceMatch(resumeFeatures.yearsExperience, jdFeatures.requiredYears);
        const educationScore = this._calculateEducationMatch(resumeFeatures.education, jdFeatures.requiredEducation);

        const totalScore = Math.round(
            skillScore * this.weights.skill +
            experienceScore * this.weights.experience +
            educationScore * this.weights.education
        );

        return {
            total: Math.min(100, Math.max(0, totalScore)),
            skill: Math.min(100, Math.max(0, skillScore)),
            experience: Math.min(100, Math.max(0, experienceScore)),
            education: Math.min(100, Math.max(0, educationScore))
        };
    },

    /**
     * 计算技能匹配度（改进版）
     */
    _calculateSkillMatch(resumeSkills, requiredSkills, positionType, positionTypeInfo, resumeFeatures) {
        let matchCount = 0;
        let totalCount = 0;
        let weightedMatchCount = 0;
        let weightedTotalCount = 0;

        const allCategories = ['programming', 'frameworks', 'databases', 'tools'];
        const categoryWeights = {
            programming: 2.0,
            frameworks: 2.5,
            databases: 1.5,
            tools: 1.0
        };

        for (const category of allCategories) {
            const resumeSet = new Set(resumeSkills[category] || []);
            const requiredSet = requiredSkills[category] || [];
            const weight = categoryWeights[category] || 1;

            for (const skill of requiredSet) {
                totalCount++;
                weightedTotalCount += weight;

                if (resumeSet.has(skill)) {
                    matchCount++;
                    weightedMatchCount += weight;
                }
            }
        }

        if (this.settings.positionTypeDetection && positionType) {
            const resumeType = resumeFeatures ? resumeFeatures.detectedType : null;
            
            if (resumeType && resumeType.type !== positionType) {
                const typeDiffPenalty = this._calculateTypeDifferencePenalty(resumeType.type, positionType);
                if (weightedMatchCount > 0) {
                    const baseScore = Math.round((weightedMatchCount / weightedTotalCount) * 100);
                    const penalizedScore = Math.round(baseScore * (1 - typeDiffPenalty));
                    return Math.max(0, penalizedScore);
                }
            }
        }

        if (weightedTotalCount === 0) return 50;
        
        const score = Math.round((weightedMatchCount / weightedTotalCount) * 100);

        if (this.settings.strictMode && score < 60) {
            return Math.round(score * 0.8);
        }

        return score;
    },

    /**
     * 计算岗位类型差异惩罚
     */
    _calculateTypeDifferencePenalty(resumeType, jdType) {
        const typePenalties = {
            'llm': {
                'frontend': 0.6,
                'backend': 0.4,
                'algorithm': 0.1,
                'llm': 0,
                'data': 0.3,
                'design': 0.8,
                'product': 0.7,
                'testing': 0.6,
                'operations': 0.6,
                'management': 0.3
            },
            'algorithm': {
                'frontend': 0.5,
                'backend': 0.3,
                'algorithm': 0,
                'llm': 0.1,
                'data': 0.2,
                'design': 0.7,
                'product': 0.6,
                'testing': 0.5,
                'operations': 0.5,
                'management': 0.3
            },
            'frontend': {
                'frontend': 0,
                'backend': 0.5,
                'algorithm': 0.5,
                'llm': 0.6,
                'data': 0.4,
                'design': 0.3,
                'product': 0.4,
                'testing': 0.3,
                'operations': 0.5,
                'management': 0.3
            },
            'backend': {
                'frontend': 0.5,
                'backend': 0,
                'algorithm': 0.4,
                'llm': 0.5,
                'data': 0.3,
                'design': 0.6,
                'product': 0.5,
                'testing': 0.3,
                'operations': 0.2,
                'management': 0.2
            },
            'data': {
                'frontend': 0.4,
                'backend': 0.3,
                'algorithm': 0.2,
                'llm': 0.3,
                'data': 0,
                'design': 0.5,
                'product': 0.3,
                'testing': 0.3,
                'operations': 0.3,
                'management': 0.3
            }
        };

        const penalties = typePenalties[resumeType] || typePenalties['backend'];
        return penalties[jdType] || 0.5;
    },

    /**
     * 计算经验匹配度
     */
    _calculateExperienceMatch(actual, required) {
        if (actual >= required) {
            const extra = actual - required;
            const bonus = Math.min(15, extra * 3);
            return 80 + bonus;
        } else {
            const deficit = required - actual;
            const penalty = deficit * 10;
            return Math.max(30, 70 - penalty);
        }
    },

    /**
     * 计算学历匹配度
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
            const bonus = Math.min(10, (resumeLevel - requiredLevel) * 5);
            return 90 + bonus;
        } else {
            const deficit = requiredLevel - resumeLevel;
            const penalty = deficit * 15;
            return Math.max(40, 75 - penalty);
        }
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
     * 提取岗位名称
     */
    _extractPositionName(text) {
        const positionPatterns = [
            /招聘\s*([^\n\r]+?)\s*(?:岗位|职位|工程师|设计师|经理|主管)/i,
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
     * 提取编程技能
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
     */
    _extractFrameworkSkills(text) {
        const skills = [];
        const frameworks = [
            'spring', 'springboot', 'spring boot', 'spring cloud', 'vue', 'vue.js', 'react',
            'angular', 'node.js', 'nodejs', 'express', 'django', 'flask', 'laravel', 'mybatis',
            'hibernate', 'netty', 'dubbo', '微服务', 'next.js', 'nuxt.js'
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
     * 估算跳槽次数
     */
    _estimateJobChanges(text) {
        const companyCount = (text.match(/公司|集团|科技|互联网|软件/i) || []).length;
        return Math.max(0, Math.round(companyCount / 2));
    },

    /**
     * 生成核心结论
     */
    _generateCoreConclusions(resumeFeatures, jdFeatures, scores, positionType) {
        const conclusions = [];
        const positionTypeInfo = this.positionTypes[positionType] || this.positionTypes.backend;

        if (this.settings.positionTypeDetection && resumeFeatures.detectedType) {
            const resumeType = resumeFeatures.detectedType.type;
            const resumeTypeInfo = this.positionTypes[resumeType] || this.positionTypes.backend;
            
            if (resumeType === positionType) {
                conclusions.push({
                    type: 'success',
                    text: `岗位类型匹配：候选人具备${positionTypeInfo.name}岗位的典型技能组合`,
                    evidence: {
                        jdType: positionType,
                        resumeType: resumeType,
                        confidence: resumeFeatures.detectedType.score
                    }
                });
            } else {
                conclusions.push({
                    type: 'warning',
                    text: `岗位类型不匹配：JD要求${positionTypeInfo.name}，但候选人技能组合更偏向${resumeTypeInfo.name}`,
                    evidence: {
                        jdType: positionType,
                        resumeType: resumeType,
                        penalty: this._calculateTypeDifferencePenalty(resumeType, positionType)
                    }
                });
            }
        }

        if (scores.skill >= 80) {
            conclusions.push({
                type: 'success',
                text: `候选人具备岗位所需的核心技术栈，技能匹配度达${scores.skill}%`,
                evidence: {
                    score: scores.skill,
                    weight: this.weights.skill
                }
            });
        } else if (scores.skill >= 60) {
            conclusions.push({
                type: 'warning',
                text: `候选人技能基本符合要求，但部分技能需要提升（匹配度${scores.skill}%）`,
                evidence: {
                    score: scores.skill,
                    weight: this.weights.skill
                }
            });
        } else {
            conclusions.push({
                type: 'danger',
                text: `候选人技能与岗位要求存在较大差距（匹配度${scores.skill}%）`,
                evidence: {
                    score: scores.skill,
                    weight: this.weights.skill
                }
            });
        }

        if (resumeFeatures.yearsExperience >= jdFeatures.requiredYears) {
            conclusions.push({
                type: 'success',
                text: `候选人工作经验${resumeFeatures.yearsExperience}年，超出岗位要求${jdFeatures.requiredYears}年`,
                evidence: {
                    actual: resumeFeatures.yearsExperience,
                    required: jdFeatures.requiredYears
                }
            });
        } else {
            conclusions.push({
                type: 'warning',
                text: `候选人工作经验${resumeFeatures.yearsExperience}年，略低于岗位要求的${jdFeatures.requiredYears}年`,
                evidence: {
                    actual: resumeFeatures.yearsExperience,
                    required: jdFeatures.requiredYears
                }
            });
        }

        if (resumeFeatures.hasLargeProject) {
            conclusions.push({
                type: 'success',
                text: '有大型项目经验，与本公司业务高度契合',
                evidence: {
                    hasLargeProject: resumeFeatures.hasLargeProject
                }
            });
        }

        return conclusions.slice(0, 5);
    },

    /**
     * 生成技能差距
     */
    _generateSkillGaps(resumeFeatures, jdFeatures, positionType) {
        const gaps = [];
        const positionTypeInfo = this.positionTypes[positionType] || this.positionTypes.backend;

        const allCategories = ['programming', 'frameworks', 'databases', 'tools'];
        
        for (const category of allCategories) {
            const resumeSet = new Set(resumeFeatures.skills[category] || []);
            const requiredSet = jdFeatures.requiredSkills[category] || [];

            for (const skill of requiredSet) {
                if (!resumeSet.has(skill)) {
                    let severity = 'low';
                    let level = '基本掌握';

                    const isKeySkill = positionTypeInfo.keySkills.includes(skill.toLowerCase());
                    if (isKeySkill) {
                        severity = 'high';
                        level = '无经验';
                    } else if (category === 'frameworks') {
                        severity = 'medium';
                        level = '了解';
                    }

                    gaps.push({
                        skill: skill,
                        level: level,
                        description: `岗位要求有${skill}相关经验，候选人简历中未提及`,
                        severity: severity,
                        evidence: {
                            category: category,
                            isKeySkill: isKeySkill,
                            required: true,
                            found: false
                        }
                    });
                }
            }
        }

        if (this.settings.positionTypeDetection && resumeFeatures.detectedType) {
            const resumeType = resumeFeatures.detectedType.type;
            if (resumeType !== positionType) {
                const resumeTypeInfo = this.positionTypes[resumeType] || this.positionTypes.backend;
                gaps.unshift({
                    skill: `${positionTypeInfo.name}核心技能`,
                    level: '严重缺失',
                    description: `候选人技能组合更偏向${resumeTypeInfo.name}，与JD要求的${positionTypeInfo.name}岗位类型存在较大差异`,
                    severity: 'high',
                    evidence: {
                        jdType: positionType,
                        resumeType: resumeType,
                        isTypeMismatch: true
                    }
                });
            }
        }

        return gaps.length > 0 ? gaps.slice(0, 5) : [];
    },

    /**
     * 生成经历亮点
     */
    _generateExperienceHighlights(resumeFeatures, jdFeatures, positionType) {
        const highlights = [];

        if (resumeFeatures.yearsExperience >= jdFeatures.requiredYears) {
            highlights.push({
                title: `${resumeFeatures.yearsExperience}年相关工作经验`,
                description: `远超岗位${jdFeatures.requiredYears}年经验要求`,
                evidence: {
                    actual: resumeFeatures.yearsExperience,
                    required: jdFeatures.requiredYears,
                    extra: resumeFeatures.yearsExperience - jdFeatures.requiredYears
                }
            });
        }

        if (resumeFeatures.hasLargeProject) {
            highlights.push({
                title: '大型项目经验',
                description: '曾参与高并发、大规模系统开发',
                evidence: {
                    keywords: ['大型', '百万', '千万', '电商', '金融', '银行']
                }
            });
        }

        if (resumeFeatures.hasTeamLead) {
            highlights.push({
                title: '团队协作能力强',
                description: '有带领小组完成项目的经历',
                evidence: {
                    keywords: ['负责', '带领', '管理', '主管']
                }
            });
        }

        const totalSkills = Object.values(resumeFeatures.skills).flat().length;
        if (totalSkills >= 5) {
            highlights.push({
                title: '技术栈全面',
                description: `掌握${totalSkills}种以上技术栈，适应能力强`,
                evidence: {
                    skillCount: totalSkills,
                    skills: Object.values(resumeFeatures.skills).flat().slice(0, 5)
                }
            });
        }

        if (resumeFeatures.education.hasMaster || resumeFeatures.education.hasDoctor) {
            highlights.push({
                title: '学历背景优秀',
                description: `${resumeFeatures.education.highest}学历，学习能力强`,
                evidence: {
                    education: resumeFeatures.education.highest
                }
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
     */
    _generateRiskPoints(resumeFeatures, jdFeatures, scores, positionType) {
        const risks = [];

        if (resumeFeatures.jobChanges >= 2 && resumeFeatures.yearsExperience <= 3) {
            risks.push({
                type: 'danger',
                title: '跳槽频繁',
                description: '近3年更换多份工作，稳定性存疑，建议背景调查时确认离职原因',
                evidence: {
                    jobChanges: resumeFeatures.jobChanges,
                    yearsExperience: resumeFeatures.yearsExperience
                }
            });
        }

        if (scores.skill < 60) {
            risks.push({
                type: 'danger',
                title: '技能差距较大',
                description: `技能匹配度仅${scores.skill}%，多项核心技能缺失，可能需要较长时间培养`,
                evidence: {
                    score: scores.skill,
                    threshold: 60
                }
            });
        } else if (scores.skill < 75) {
            risks.push({
                type: 'warning',
                title: '部分技能缺失',
                description: `技能匹配度${scores.skill}%，存在部分技能需要补充学习`,
                evidence: {
                    score: scores.skill,
                    threshold: 75
                }
            });
        }

        if (this.settings.positionTypeDetection && resumeFeatures.detectedType) {
            const resumeType = resumeFeatures.detectedType.type;
            if (resumeType !== positionType) {
                const positionTypeInfo = this.positionTypes[positionType] || this.positionTypes.backend;
                const resumeTypeInfo = this.positionTypes[resumeType] || this.positionTypes.backend;
                
                risks.unshift({
                    type: 'danger',
                    title: '岗位类型不匹配',
                    description: `JD要求${positionTypeInfo.name}岗位，但候选人技能组合更偏向${resumeTypeInfo.name}，转型风险较高`,
                    evidence: {
                        jdType: positionType,
                        resumeType: resumeType,
                        penalty: this._calculateTypeDifferencePenalty(resumeType, positionType)
                    }
                });
            }
        }

        if (resumeFeatures.yearsExperience < jdFeatures.requiredYears - 1) {
            risks.push({
                type: 'warning',
                title: '经验明显不足',
                description: `候选人${resumeFeatures.yearsExperience}年经验与岗位要求${jdFeatures.requiredYears}年差距较大`,
                evidence: {
                    actual: resumeFeatures.yearsExperience,
                    required: jdFeatures.requiredYears,
                    deficit: jdFeatures.requiredYears - resumeFeatures.yearsExperience
                }
            });
        }

        risks.push({
            type: 'warning',
            title: '薪资预期可能较高',
            description: '根据候选人经验和技能，薪资预期可能超出预算范围',
            evidence: {
                yearsExperience: resumeFeatures.yearsExperience,
                skillMatch: scores.skill
            }
        });

        return risks.slice(0, 4);
    },

    /**
     * 生成优化建议
     */
    _generateOptimizationSuggestions(resumeFeatures, jdFeatures, scores, positionType) {
        const suggestions = [];
        let order = 1;

        if (this.settings.positionTypeDetection && resumeFeatures.detectedType) {
            const resumeType = resumeFeatures.detectedType.type;
            if (resumeType !== positionType) {
                const positionTypeInfo = this.positionTypes[positionType] || this.positionTypes.backend;
                suggestions.push({
                    order: order++,
                    title: '岗位类型评估',
                    description: `建议重新评估候选人是否适合${positionTypeInfo.name}岗位，或考虑推荐到更匹配的岗位`,
                    evidence: {
                        jdType: positionType,
                        resumeType: resumeType
                    }
                });
            }
        }

        if (scores.skill < 80) {
            suggestions.push({
                order: order++,
                title: '技能评估面试',
                description: '建议在技术面试中重点考察核心技能的实际应用能力，可安排编程题或系统设计题',
                evidence: {
                    score: scores.skill,
                    weight: this.weights.skill
                }
            });
        }

        if (resumeFeatures.jobChanges >= 2) {
            suggestions.push({
                order: order++,
                title: '背景调查关注',
                description: '背景调查时重点确认离职原因和工作稳定性，了解真实工作表现',
                evidence: {
                    jobChanges: resumeFeatures.jobChanges
                }
            });
        }

        if (resumeFeatures.yearsExperience < jdFeatures.requiredYears) {
            suggestions.push({
                order: order++,
                title: '试用期考核',
                description: '建议设置明确的试用期目标，重点考察技术适应能力和学习速度',
                evidence: {
                    actual: resumeFeatures.yearsExperience,
                    required: jdFeatures.requiredYears
                }
            });
        }

        suggestions.push({
            order: order++,
            title: '薪资谈判策略',
            description: '准备薪资谈判方案，可考虑以绩效奖金或股票期权形式补充固定薪资差距',
            evidence: {
                scores: scores
            }
        });

        suggestions.push({
            order: order++,
            title: '技能培养计划',
            description: '如果录用，建议制定针对性的技能培养计划，弥补技能差距',
            evidence: {
                skillGaps: this._generateSkillGaps(resumeFeatures, jdFeatures, positionType).slice(0, 3)
            }
        });

        return suggestions;
    },

    /**
     * 延迟函数
     */
    _delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    /**
     * 获取历史分析记录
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

if (typeof module !== 'undefined' && module.exports) {
    module.exports = AIService;
}
