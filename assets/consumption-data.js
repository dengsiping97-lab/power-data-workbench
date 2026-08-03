window.CONSUMPTION_DATA = {
    "updatedAt": "2026-08-03",
    "publicWindow": {
        "label": "滚动近两年",
        "cutoff": "2024-08-03",
        "asOf": "2026-08-03"
    },
    "freshness": {
        "monthRate": "2026-06",
        "cumulativeRate": "2026-06",
        "generation": "2026-06",
        "capacity": "2026-06",
        "utilizationHours": "2026-06"
    },
    "coverage": {
        "regionCount": 34,
        "monthRate": {
            "month": "2026-06",
            "wind": 28,
            "solar": 28
        },
        "cumulativeRate": {
            "month": "2026-06",
            "wind": 28,
            "solar": 28
        }
    },
    "latestUtilizationScope": "国网区域（不含蒙西）；不覆盖南网省区",
    "sources": {
        "utilization": "2026-06为用户提供国网区域表（不含蒙西）；历史序列采用iFinD优先，Wind与官方整理值用于补缺和复核",
        "generation": "国家统计局规模以上工业发电量口径，经金融数据库整理",
        "capacity": "全国全口径累计装机，经金融数据库整理",
        "utilizationHours": "全国累计利用小时，经金融数据库整理"
    },
    "datasets": [
        {
            "module": "新能源消纳",
            "name": "新能源利用率_月度主表.csv",
            "grain": "区域-月",
            "status": "已接入消纳页"
        },
        {
            "module": "新能源消纳",
            "name": "新能源利用率_国网区域_2026年1-6月.csv",
            "grain": "国网合计/大区/区域",
            "status": "2026-06已接入，范围不含蒙西"
        },
        {
            "module": "新能源消纳",
            "name": "新能源消纳_全国月度.csv",
            "grain": "全国-电源-月-指标",
            "status": "已接入消纳页"
        }
    ],
    "nationalUtilization": [
        {
            "month": "2024-08",
            "region": "全国",
            "windMonthRate": 96.5,
            "windCumulativeRate": 96.4,
            "solarMonthRate": 97.7,
            "solarCumulativeRate": 97.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "全国",
            "windMonthRate": 96.8,
            "windCumulativeRate": 96.4,
            "solarMonthRate": 97.9,
            "solarCumulativeRate": 97.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "全国",
            "windMonthRate": 96.2,
            "windCumulativeRate": 96.4,
            "solarMonthRate": 95.8,
            "solarCumulativeRate": 97.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "全国",
            "windMonthRate": 95.8,
            "windCumulativeRate": 96.3,
            "solarMonthRate": 96.2,
            "solarCumulativeRate": 97,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "全国",
            "windMonthRate": 95.3,
            "windCumulativeRate": 95.9,
            "solarMonthRate": 95.1,
            "solarCumulativeRate": 96.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "全国",
            "windMonthRate": 94.8,
            "windCumulativeRate": 94.8,
            "solarMonthRate": 94.4,
            "solarCumulativeRate": 94.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "全国",
            "windMonthRate": 92.9,
            "windCumulativeRate": 93.8,
            "solarMonthRate": 93.4,
            "solarCumulativeRate": 93.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "全国",
            "windMonthRate": 92.8,
            "windCumulativeRate": 93.4,
            "solarMonthRate": 93.6,
            "solarCumulativeRate": 93.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "全国",
            "windMonthRate": 92.4,
            "windCumulativeRate": 93.2,
            "solarMonthRate": 94,
            "solarCumulativeRate": 93.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "全国",
            "windMonthRate": 93.2,
            "windCumulativeRate": 93.2,
            "solarMonthRate": 94.2,
            "solarCumulativeRate": 94,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "全国",
            "windMonthRate": 94.3,
            "windCumulativeRate": 93.4,
            "solarMonthRate": 95.4,
            "solarCumulativeRate": 94.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "全国",
            "windMonthRate": 97,
            "windCumulativeRate": 93.8,
            "solarMonthRate": 96.4,
            "solarCumulativeRate": 94.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "全国",
            "windMonthRate": 96.6,
            "windCumulativeRate": 94.1,
            "solarMonthRate": 96.4,
            "solarCumulativeRate": 94.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "全国",
            "windMonthRate": 95.4,
            "windCumulativeRate": 94.2,
            "solarMonthRate": 95,
            "solarCumulativeRate": 95,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "全国",
            "windMonthRate": 96.4,
            "windCumulativeRate": 94.4,
            "solarMonthRate": 94.8,
            "solarCumulativeRate": 94.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "全国",
            "windMonthRate": 93.1,
            "windCumulativeRate": 94.3,
            "solarMonthRate": 93.7,
            "solarCumulativeRate": 94.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "全国",
            "windMonthRate": 94.3,
            "windCumulativeRate": 94.3,
            "solarMonthRate": 94.6,
            "solarCumulativeRate": 94.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "全国",
            "windMonthRate": 94.5,
            "windCumulativeRate": 94.5,
            "solarMonthRate": 94.3,
            "solarCumulativeRate": 94.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "全国",
            "windMonthRate": null,
            "windCumulativeRate": 91.5,
            "solarMonthRate": null,
            "solarCumulativeRate": 90.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "全国",
            "windMonthRate": null,
            "windCumulativeRate": 91.9,
            "solarMonthRate": null,
            "solarCumulativeRate": 91.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-06",
            "region": "全国",
            "windMonthRate": 92.935265,
            "windCumulativeRate": 91.217063,
            "solarMonthRate": 93.995093,
            "solarCumulativeRate": 91.416151,
            "scope": "国网区域（不含蒙西）"
        }
    ],
    "regionalUtilization": [
        {
            "month": "2024-08",
            "region": "安徽",
            "windMonthRate": 100,
            "windCumulativeRate": 99.9,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "北京",
            "windMonthRate": 100,
            "windCumulativeRate": 98.2,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "重庆",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "福建",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "甘肃",
            "windMonthRate": 89.2,
            "windCumulativeRate": 93.2,
            "solarMonthRate": 90.7,
            "solarCumulativeRate": 91.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "广东",
            "windMonthRate": 98.8,
            "windCumulativeRate": 99.4,
            "solarMonthRate": 99.9,
            "solarCumulativeRate": 99.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "广西",
            "windMonthRate": 95.9,
            "windCumulativeRate": 99.4,
            "solarMonthRate": 98,
            "solarCumulativeRate": 98.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "贵州",
            "windMonthRate": 99.9,
            "windCumulativeRate": 99.6,
            "solarMonthRate": 98.1,
            "solarCumulativeRate": 98.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "海南",
            "windMonthRate": 100,
            "windCumulativeRate": 99.9,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "河北",
            "windMonthRate": 97.4,
            "windCumulativeRate": 94.2,
            "solarMonthRate": 99.2,
            "solarCumulativeRate": 96.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "河南",
            "windMonthRate": 97.9,
            "windCumulativeRate": 96.1,
            "solarMonthRate": 99.8,
            "solarCumulativeRate": 98,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "黑龙江",
            "windMonthRate": 99.4,
            "windCumulativeRate": 95.2,
            "solarMonthRate": 100,
            "solarCumulativeRate": 96.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "湖北",
            "windMonthRate": 99.5,
            "windCumulativeRate": 97.6,
            "solarMonthRate": 99.3,
            "solarCumulativeRate": 97.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "湖南",
            "windMonthRate": 99.9,
            "windCumulativeRate": 95.8,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "吉林",
            "windMonthRate": 99.5,
            "windCumulativeRate": 93.2,
            "solarMonthRate": 100,
            "solarCumulativeRate": 97.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "江苏",
            "windMonthRate": 100,
            "windCumulativeRate": 99.9,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "江西",
            "windMonthRate": 100,
            "windCumulativeRate": 99.7,
            "solarMonthRate": 100,
            "solarCumulativeRate": 98.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "辽宁",
            "windMonthRate": 99.9,
            "windCumulativeRate": 94.4,
            "solarMonthRate": 100,
            "solarCumulativeRate": 97,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "蒙东",
            "windMonthRate": 99,
            "windCumulativeRate": 93.5,
            "solarMonthRate": 99.7,
            "solarCumulativeRate": 97.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "蒙西",
            "windMonthRate": 97.8,
            "windCumulativeRate": 95.2,
            "solarMonthRate": 98.5,
            "solarCumulativeRate": 94.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "宁夏",
            "windMonthRate": 95.9,
            "windCumulativeRate": 98,
            "solarMonthRate": 95,
            "solarCumulativeRate": 97,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "青海",
            "windMonthRate": 92.2,
            "windCumulativeRate": 93.1,
            "solarMonthRate": 86.9,
            "solarCumulativeRate": 90.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "全国",
            "windMonthRate": 96.5,
            "windCumulativeRate": 96.4,
            "solarMonthRate": 97.7,
            "solarCumulativeRate": 97.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "山东",
            "windMonthRate": 99.4,
            "windCumulativeRate": 96.7,
            "solarMonthRate": 99.9,
            "solarCumulativeRate": 98.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "山西",
            "windMonthRate": 99.7,
            "windCumulativeRate": 99,
            "solarMonthRate": 100,
            "solarCumulativeRate": 98.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "陕西",
            "windMonthRate": 93.9,
            "windCumulativeRate": 95.9,
            "solarMonthRate": 96.6,
            "solarCumulativeRate": 96.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "上海",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "四川",
            "windMonthRate": 99.8,
            "windCumulativeRate": 100,
            "solarMonthRate": 99,
            "solarCumulativeRate": 99.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "天津",
            "windMonthRate": 100,
            "windCumulativeRate": 99.5,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "西藏",
            "windMonthRate": 54.6,
            "windCumulativeRate": 86.6,
            "solarMonthRate": 70,
            "solarCumulativeRate": 70.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "新疆",
            "windMonthRate": 91.6,
            "windCumulativeRate": 93.9,
            "solarMonthRate": 89.7,
            "solarCumulativeRate": 93.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "云南",
            "windMonthRate": 98,
            "windCumulativeRate": 98.9,
            "solarMonthRate": 94.7,
            "solarCumulativeRate": 95.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-08",
            "region": "浙江",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "安徽",
            "windMonthRate": 100,
            "windCumulativeRate": 99.9,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "北京",
            "windMonthRate": 100,
            "windCumulativeRate": 98.3,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "重庆",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "福建",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "甘肃",
            "windMonthRate": 98,
            "windCumulativeRate": 93.8,
            "solarMonthRate": 96.9,
            "solarCumulativeRate": 92.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "广东",
            "windMonthRate": 99.3,
            "windCumulativeRate": 99.4,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "广西",
            "windMonthRate": 98.9,
            "windCumulativeRate": 99.3,
            "solarMonthRate": 99.6,
            "solarCumulativeRate": 98.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "贵州",
            "windMonthRate": 99.8,
            "windCumulativeRate": 99.6,
            "solarMonthRate": 96.5,
            "solarCumulativeRate": 98.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "海南",
            "windMonthRate": 100,
            "windCumulativeRate": 99.9,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "河北",
            "windMonthRate": 95.6,
            "windCumulativeRate": 94.3,
            "solarMonthRate": 98.4,
            "solarCumulativeRate": 96.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "河南",
            "windMonthRate": 97.7,
            "windCumulativeRate": 96.3,
            "solarMonthRate": 99.4,
            "solarCumulativeRate": 98.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "黑龙江",
            "windMonthRate": 97.2,
            "windCumulativeRate": 95.5,
            "solarMonthRate": 98.2,
            "solarCumulativeRate": 97,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "湖北",
            "windMonthRate": 99.4,
            "windCumulativeRate": 97.9,
            "solarMonthRate": 98.9,
            "solarCumulativeRate": 97.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "湖南",
            "windMonthRate": 99.7,
            "windCumulativeRate": 96.2,
            "solarMonthRate": 99.7,
            "solarCumulativeRate": 99.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "吉林",
            "windMonthRate": 98,
            "windCumulativeRate": 93.7,
            "solarMonthRate": 99.2,
            "solarCumulativeRate": 97.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "江苏",
            "windMonthRate": 99.2,
            "windCumulativeRate": 99.8,
            "solarMonthRate": 99.8,
            "solarCumulativeRate": 99.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "江西",
            "windMonthRate": 99.9,
            "windCumulativeRate": 99.7,
            "solarMonthRate": 99.8,
            "solarCumulativeRate": 99,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "辽宁",
            "windMonthRate": 97.9,
            "windCumulativeRate": 94.8,
            "solarMonthRate": 97.9,
            "solarCumulativeRate": 97.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "蒙东",
            "windMonthRate": 95.1,
            "windCumulativeRate": 93.6,
            "solarMonthRate": 98.5,
            "solarCumulativeRate": 97.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "蒙西",
            "windMonthRate": 97.4,
            "windCumulativeRate": 95.5,
            "solarMonthRate": 98.9,
            "solarCumulativeRate": 94.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "宁夏",
            "windMonthRate": 94.3,
            "windCumulativeRate": 97.5,
            "solarMonthRate": 92.6,
            "solarCumulativeRate": 96.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "青海",
            "windMonthRate": 94.1,
            "windCumulativeRate": 93.2,
            "solarMonthRate": 90.2,
            "solarCumulativeRate": 90.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "全国",
            "windMonthRate": 96.8,
            "windCumulativeRate": 96.4,
            "solarMonthRate": 97.9,
            "solarCumulativeRate": 97.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "山东",
            "windMonthRate": 98.5,
            "windCumulativeRate": 96.8,
            "solarMonthRate": 99.6,
            "solarCumulativeRate": 98.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "山西",
            "windMonthRate": 99.2,
            "windCumulativeRate": 99,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "陕西",
            "windMonthRate": 90.6,
            "windCumulativeRate": 95.1,
            "solarMonthRate": 95.1,
            "solarCumulativeRate": 96.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "上海",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "四川",
            "windMonthRate": 99.8,
            "windCumulativeRate": 100,
            "solarMonthRate": 97.7,
            "solarCumulativeRate": 99.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "天津",
            "windMonthRate": 100,
            "windCumulativeRate": 99.5,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "西藏",
            "windMonthRate": 88.7,
            "windCumulativeRate": 86.7,
            "solarMonthRate": 73.2,
            "solarCumulativeRate": 71,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "新疆",
            "windMonthRate": 88.3,
            "windCumulativeRate": 93.3,
            "solarMonthRate": 87.5,
            "solarCumulativeRate": 92.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "云南",
            "windMonthRate": 99.7,
            "windCumulativeRate": 99,
            "solarMonthRate": 99.5,
            "solarCumulativeRate": 96,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-09",
            "region": "浙江",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "安徽",
            "windMonthRate": 100,
            "windCumulativeRate": 99.9,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "北京",
            "windMonthRate": 100,
            "windCumulativeRate": 98.5,
            "solarMonthRate": 99.9,
            "solarCumulativeRate": 99.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "重庆",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "福建",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "甘肃",
            "windMonthRate": 92.9,
            "windCumulativeRate": 93.7,
            "solarMonthRate": 87.6,
            "solarCumulativeRate": 91.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "广东",
            "windMonthRate": 99.3,
            "windCumulativeRate": 99.4,
            "solarMonthRate": 99.9,
            "solarCumulativeRate": 99.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "广西",
            "windMonthRate": 95.5,
            "windCumulativeRate": 98.4,
            "solarMonthRate": 96.4,
            "solarCumulativeRate": 98.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "贵州",
            "windMonthRate": 99.8,
            "windCumulativeRate": 99.6,
            "solarMonthRate": 95.5,
            "solarCumulativeRate": 98,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "海南",
            "windMonthRate": 100,
            "windCumulativeRate": 99.9,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "河北",
            "windMonthRate": 97,
            "windCumulativeRate": 94.6,
            "solarMonthRate": 95.3,
            "solarCumulativeRate": 96.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "河南",
            "windMonthRate": 96.4,
            "windCumulativeRate": 96.3,
            "solarMonthRate": 97.9,
            "solarCumulativeRate": 98.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "黑龙江",
            "windMonthRate": 92.2,
            "windCumulativeRate": 95,
            "solarMonthRate": 94.8,
            "solarCumulativeRate": 96.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "湖北",
            "windMonthRate": 99.5,
            "windCumulativeRate": 98,
            "solarMonthRate": 97.3,
            "solarCumulativeRate": 97.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "湖南",
            "windMonthRate": 99.8,
            "windCumulativeRate": 96.7,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "吉林",
            "windMonthRate": 95.4,
            "windCumulativeRate": 94,
            "solarMonthRate": 98.3,
            "solarCumulativeRate": 97.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "江苏",
            "windMonthRate": 99.6,
            "windCumulativeRate": 99.8,
            "solarMonthRate": 99.8,
            "solarCumulativeRate": 99.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "江西",
            "windMonthRate": 97.7,
            "windCumulativeRate": 99.4,
            "solarMonthRate": 97,
            "solarCumulativeRate": 98.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "辽宁",
            "windMonthRate": 96.7,
            "windCumulativeRate": 95,
            "solarMonthRate": 97.2,
            "solarCumulativeRate": 97.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "蒙东",
            "windMonthRate": 91.7,
            "windCumulativeRate": 93.4,
            "solarMonthRate": 95.1,
            "solarCumulativeRate": 97.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "蒙西",
            "windMonthRate": 94.9,
            "windCumulativeRate": 95.4,
            "solarMonthRate": 95.4,
            "solarCumulativeRate": 94.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "宁夏",
            "windMonthRate": 97.8,
            "windCumulativeRate": 97.5,
            "solarMonthRate": 88.3,
            "solarCumulativeRate": 95.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "青海",
            "windMonthRate": 91.6,
            "windCumulativeRate": 93.1,
            "solarMonthRate": 88.6,
            "solarCumulativeRate": 90.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "全国",
            "windMonthRate": 96.2,
            "windCumulativeRate": 96.4,
            "solarMonthRate": 95.8,
            "solarCumulativeRate": 97.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "山东",
            "windMonthRate": 94,
            "windCumulativeRate": 96.6,
            "solarMonthRate": 96.4,
            "solarCumulativeRate": 98.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "山西",
            "windMonthRate": 99.3,
            "windCumulativeRate": 99.1,
            "solarMonthRate": 99.9,
            "solarCumulativeRate": 99.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "陕西",
            "windMonthRate": 93.1,
            "windCumulativeRate": 94.8,
            "solarMonthRate": 91.6,
            "solarCumulativeRate": 95.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "上海",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "四川",
            "windMonthRate": 99.8,
            "windCumulativeRate": 100,
            "solarMonthRate": 96,
            "solarCumulativeRate": 99.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "天津",
            "windMonthRate": 99.6,
            "windCumulativeRate": 99.5,
            "solarMonthRate": 99.6,
            "solarCumulativeRate": 99.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "西藏",
            "windMonthRate": 65.3,
            "windCumulativeRate": 83.5,
            "solarMonthRate": 65.5,
            "solarCumulativeRate": 70.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "新疆",
            "windMonthRate": 93.2,
            "windCumulativeRate": 93.3,
            "solarMonthRate": 87.9,
            "solarCumulativeRate": 92.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "云南",
            "windMonthRate": 99.9,
            "windCumulativeRate": 99.1,
            "solarMonthRate": 99.6,
            "solarCumulativeRate": 96.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-10",
            "region": "浙江",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "安徽",
            "windMonthRate": 100,
            "windCumulativeRate": 99.9,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "北京",
            "windMonthRate": 98.3,
            "windCumulativeRate": 98.5,
            "solarMonthRate": 99.8,
            "solarCumulativeRate": 99.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "重庆",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "福建",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "甘肃",
            "windMonthRate": 96.7,
            "windCumulativeRate": 93.9,
            "solarMonthRate": 91.1,
            "solarCumulativeRate": 91.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "广东",
            "windMonthRate": 100,
            "windCumulativeRate": 99.5,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "广西",
            "windMonthRate": 97.7,
            "windCumulativeRate": 98.4,
            "solarMonthRate": 99,
            "solarCumulativeRate": 98.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "贵州",
            "windMonthRate": 99.7,
            "windCumulativeRate": 99.6,
            "solarMonthRate": 97.6,
            "solarCumulativeRate": 98,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "海南",
            "windMonthRate": 100,
            "windCumulativeRate": 99.9,
            "solarMonthRate": 99.1,
            "solarCumulativeRate": 99.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "河北",
            "windMonthRate": 89.8,
            "windCumulativeRate": 94,
            "solarMonthRate": 94.1,
            "solarCumulativeRate": 96.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "河南",
            "windMonthRate": 96.3,
            "windCumulativeRate": 96.3,
            "solarMonthRate": 98.2,
            "solarCumulativeRate": 98.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "黑龙江",
            "windMonthRate": 94.6,
            "windCumulativeRate": 95,
            "solarMonthRate": 94.4,
            "solarCumulativeRate": 96.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "湖北",
            "windMonthRate": 99.4,
            "windCumulativeRate": 98.1,
            "solarMonthRate": 98.6,
            "solarCumulativeRate": 97.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "湖南",
            "windMonthRate": 100,
            "windCumulativeRate": 97,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "吉林",
            "windMonthRate": 90.3,
            "windCumulativeRate": 93.5,
            "solarMonthRate": 96.1,
            "solarCumulativeRate": 97.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "江苏",
            "windMonthRate": 99.1,
            "windCumulativeRate": 99.7,
            "solarMonthRate": 99.8,
            "solarCumulativeRate": 99.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "江西",
            "windMonthRate": 99.9,
            "windCumulativeRate": 99.5,
            "solarMonthRate": 99.6,
            "solarCumulativeRate": 98.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "辽宁",
            "windMonthRate": 94.9,
            "windCumulativeRate": 95,
            "solarMonthRate": 97.5,
            "solarCumulativeRate": 97.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "蒙东",
            "windMonthRate": 94.5,
            "windCumulativeRate": 93.5,
            "solarMonthRate": 95.5,
            "solarCumulativeRate": 97.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "蒙西",
            "windMonthRate": 95.1,
            "windCumulativeRate": 95.4,
            "solarMonthRate": 94.5,
            "solarCumulativeRate": 94.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "宁夏",
            "windMonthRate": 97.3,
            "windCumulativeRate": 97.5,
            "solarMonthRate": 90,
            "solarCumulativeRate": 95.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "青海",
            "windMonthRate": 89.9,
            "windCumulativeRate": 92.8,
            "solarMonthRate": 90.6,
            "solarCumulativeRate": 90.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "全国",
            "windMonthRate": 95.8,
            "windCumulativeRate": 96.3,
            "solarMonthRate": 96.2,
            "solarCumulativeRate": 97,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "山东",
            "windMonthRate": 93.5,
            "windCumulativeRate": 96.4,
            "solarMonthRate": 97.8,
            "solarCumulativeRate": 98.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "山西",
            "windMonthRate": 98.5,
            "windCumulativeRate": 99,
            "solarMonthRate": 98.4,
            "solarCumulativeRate": 99,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "陕西",
            "windMonthRate": 89.5,
            "windCumulativeRate": 94.3,
            "solarMonthRate": 88,
            "solarCumulativeRate": 95.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "上海",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "四川",
            "windMonthRate": 97.7,
            "windCumulativeRate": 99.8,
            "solarMonthRate": 94.8,
            "solarCumulativeRate": 98.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "天津",
            "windMonthRate": 98.8,
            "windCumulativeRate": 99.5,
            "solarMonthRate": 98.6,
            "solarCumulativeRate": 99.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "西藏",
            "windMonthRate": 77.1,
            "windCumulativeRate": 82.5,
            "solarMonthRate": 65.2,
            "solarCumulativeRate": 69.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "新疆",
            "windMonthRate": 93.1,
            "windCumulativeRate": 93.3,
            "solarMonthRate": 90.1,
            "solarCumulativeRate": 92.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "云南",
            "windMonthRate": 99.9,
            "windCumulativeRate": 99.1,
            "solarMonthRate": 98.7,
            "solarCumulativeRate": 96.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-11",
            "region": "浙江",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "安徽",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "北京",
            "windMonthRate": 98.2,
            "windCumulativeRate": 98.4,
            "solarMonthRate": 99.3,
            "solarCumulativeRate": 99.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "重庆",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "福建",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "甘肃",
            "windMonthRate": 96.2,
            "windCumulativeRate": 94,
            "solarMonthRate": 87.6,
            "solarCumulativeRate": 91.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "广东",
            "windMonthRate": 99.5,
            "windCumulativeRate": 99.5,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "广西",
            "windMonthRate": 97.5,
            "windCumulativeRate": 98.2,
            "solarMonthRate": 99.2,
            "solarCumulativeRate": 98.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "贵州",
            "windMonthRate": 99.8,
            "windCumulativeRate": 99.6,
            "solarMonthRate": 98.1,
            "solarCumulativeRate": 98,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "海南",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 99.9,
            "solarCumulativeRate": 99.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "河北",
            "windMonthRate": 83.1,
            "windCumulativeRate": 92.6,
            "solarMonthRate": 91.6,
            "solarCumulativeRate": 96.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "河南",
            "windMonthRate": 97.8,
            "windCumulativeRate": 96.4,
            "solarMonthRate": 98.5,
            "solarCumulativeRate": 98.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "黑龙江",
            "windMonthRate": 97.3,
            "windCumulativeRate": 95.2,
            "solarMonthRate": 97.8,
            "solarCumulativeRate": 96.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "湖北",
            "windMonthRate": 99.7,
            "windCumulativeRate": 98.3,
            "solarMonthRate": 98.8,
            "solarCumulativeRate": 97.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "湖南",
            "windMonthRate": 99.7,
            "windCumulativeRate": 97.2,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "吉林",
            "windMonthRate": 94.1,
            "windCumulativeRate": 93.6,
            "solarMonthRate": 96.7,
            "solarCumulativeRate": 97.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "江苏",
            "windMonthRate": 99.2,
            "windCumulativeRate": 99.7,
            "solarMonthRate": 99.8,
            "solarCumulativeRate": 99.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "江西",
            "windMonthRate": 99.9,
            "windCumulativeRate": 99.5,
            "solarMonthRate": 99.8,
            "solarCumulativeRate": 99,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "辽宁",
            "windMonthRate": 98.3,
            "windCumulativeRate": 95.3,
            "solarMonthRate": 98.6,
            "solarCumulativeRate": 97.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "蒙东",
            "windMonthRate": 96.9,
            "windCumulativeRate": 94,
            "solarMonthRate": 95.2,
            "solarCumulativeRate": 97.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "蒙西",
            "windMonthRate": 91.9,
            "windCumulativeRate": 93.7,
            "solarMonthRate": 84.3,
            "solarCumulativeRate": 93.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "宁夏",
            "windMonthRate": 98.8,
            "windCumulativeRate": 97.6,
            "solarMonthRate": 93.3,
            "solarCumulativeRate": 95.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "青海",
            "windMonthRate": 92.3,
            "windCumulativeRate": 92.8,
            "solarMonthRate": 91.6,
            "solarCumulativeRate": 90.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "全国",
            "windMonthRate": 95.3,
            "windCumulativeRate": 95.9,
            "solarMonthRate": 95.1,
            "solarCumulativeRate": 96.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "山东",
            "windMonthRate": 96.6,
            "windCumulativeRate": 96.4,
            "solarMonthRate": 98.4,
            "solarCumulativeRate": 98.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "山西",
            "windMonthRate": 96.6,
            "windCumulativeRate": 98.7,
            "solarMonthRate": 90.1,
            "solarCumulativeRate": 98.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "陕西",
            "windMonthRate": 95.7,
            "windCumulativeRate": 94.4,
            "solarMonthRate": 89,
            "solarCumulativeRate": 94.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "上海",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "四川",
            "windMonthRate": 98.6,
            "windCumulativeRate": 99.6,
            "solarMonthRate": 96.5,
            "solarCumulativeRate": 98.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "天津",
            "windMonthRate": 96.2,
            "windCumulativeRate": 99,
            "solarMonthRate": 94,
            "solarCumulativeRate": 99,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "西藏",
            "windMonthRate": 84.6,
            "windCumulativeRate": 83,
            "solarMonthRate": 57.3,
            "solarCumulativeRate": 68.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "新疆",
            "windMonthRate": 95.7,
            "windCumulativeRate": 93.4,
            "solarMonthRate": 91.4,
            "solarCumulativeRate": 92.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "云南",
            "windMonthRate": 99.1,
            "windCumulativeRate": 99.1,
            "solarMonthRate": 97.6,
            "solarCumulativeRate": 96.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2024-12",
            "region": "浙江",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "安徽",
            "windMonthRate": 99.6,
            "windCumulativeRate": 99.6,
            "solarMonthRate": 99.4,
            "solarCumulativeRate": 99.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "北京",
            "windMonthRate": 93,
            "windCumulativeRate": 93,
            "solarMonthRate": 98.7,
            "solarCumulativeRate": 98.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "重庆",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "福建",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "甘肃",
            "windMonthRate": 94.6,
            "windCumulativeRate": 94.6,
            "solarMonthRate": 87.2,
            "solarCumulativeRate": 87.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "广东",
            "windMonthRate": 96.8,
            "windCumulativeRate": 96.8,
            "solarMonthRate": 99.5,
            "solarCumulativeRate": 99.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "广西",
            "windMonthRate": 93.5,
            "windCumulativeRate": 93.5,
            "solarMonthRate": null,
            "solarCumulativeRate": 95.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "贵州",
            "windMonthRate": 99.6,
            "windCumulativeRate": 99.6,
            "solarMonthRate": 96.2,
            "solarCumulativeRate": 96.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "海南",
            "windMonthRate": null,
            "windCumulativeRate": 99.8,
            "solarMonthRate": 96.2,
            "solarCumulativeRate": 96.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "河北",
            "windMonthRate": 89.6,
            "windCumulativeRate": 89.6,
            "solarMonthRate": 90.4,
            "solarCumulativeRate": 90.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "河南",
            "windMonthRate": 96.8,
            "windCumulativeRate": 96.8,
            "solarMonthRate": 98.4,
            "solarCumulativeRate": 98.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "黑龙江",
            "windMonthRate": 96.4,
            "windCumulativeRate": 96.4,
            "solarMonthRate": 96.6,
            "solarCumulativeRate": 96.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "湖北",
            "windMonthRate": 98.6,
            "windCumulativeRate": 98.6,
            "solarMonthRate": 92.8,
            "solarCumulativeRate": 92.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "湖南",
            "windMonthRate": 99.9,
            "windCumulativeRate": 99.9,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "吉林",
            "windMonthRate": 93.1,
            "windCumulativeRate": 93.1,
            "solarMonthRate": 99.1,
            "solarCumulativeRate": 99.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "江苏",
            "windMonthRate": 97.8,
            "windCumulativeRate": 97.8,
            "solarMonthRate": 99.6,
            "solarCumulativeRate": 99.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "江西",
            "windMonthRate": 99.2,
            "windCumulativeRate": 99.2,
            "solarMonthRate": 97.1,
            "solarCumulativeRate": 97.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "辽宁",
            "windMonthRate": 96.4,
            "windCumulativeRate": 96.4,
            "solarMonthRate": 98.7,
            "solarCumulativeRate": 98.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "蒙东",
            "windMonthRate": 94.6,
            "windCumulativeRate": 94.6,
            "solarMonthRate": 95.6,
            "solarCumulativeRate": 95.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "蒙西",
            "windMonthRate": 91.9,
            "windCumulativeRate": 91.9,
            "solarMonthRate": 90.6,
            "solarCumulativeRate": 90.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "宁夏",
            "windMonthRate": 96.2,
            "windCumulativeRate": 96.2,
            "solarMonthRate": null,
            "solarCumulativeRate": 90.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "青海",
            "windMonthRate": 91.7,
            "windCumulativeRate": 91.7,
            "solarMonthRate": null,
            "solarCumulativeRate": 92.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "全国",
            "windMonthRate": 94.8,
            "windCumulativeRate": 94.8,
            "solarMonthRate": 94.4,
            "solarCumulativeRate": 94.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "山东",
            "windMonthRate": null,
            "windCumulativeRate": 93.6,
            "solarMonthRate": null,
            "solarCumulativeRate": 96.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "山西",
            "windMonthRate": 96.6,
            "windCumulativeRate": 96.6,
            "solarMonthRate": 98,
            "solarCumulativeRate": 98,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "陕西",
            "windMonthRate": 93.5,
            "windCumulativeRate": 93.5,
            "solarMonthRate": null,
            "solarCumulativeRate": 88.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "上海",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "四川",
            "windMonthRate": 97.5,
            "windCumulativeRate": 97.5,
            "solarMonthRate": 97.9,
            "solarCumulativeRate": 97.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "天津",
            "windMonthRate": 94.9,
            "windCumulativeRate": 94.9,
            "solarMonthRate": 93.3,
            "solarCumulativeRate": 93.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "西藏",
            "windMonthRate": 70.4,
            "windCumulativeRate": 70.4,
            "solarMonthRate": 66,
            "solarCumulativeRate": 66,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "新疆",
            "windMonthRate": 94.2,
            "windCumulativeRate": 94.2,
            "solarMonthRate": 89.2,
            "solarCumulativeRate": 89.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "云南",
            "windMonthRate": 96.8,
            "windCumulativeRate": 96.8,
            "solarMonthRate": 96.3,
            "solarCumulativeRate": 96.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-01",
            "region": "浙江",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "安徽",
            "windMonthRate": 99.7,
            "windCumulativeRate": 99.6,
            "solarMonthRate": 99.7,
            "solarCumulativeRate": 99.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "北京",
            "windMonthRate": 81.5,
            "windCumulativeRate": 88,
            "solarMonthRate": 98.3,
            "solarCumulativeRate": 98.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "重庆",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "福建",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "甘肃",
            "windMonthRate": 91.8,
            "windCumulativeRate": 93.3,
            "solarMonthRate": 86,
            "solarCumulativeRate": 86.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "广东",
            "windMonthRate": 98.4,
            "windCumulativeRate": 97.6,
            "solarMonthRate": 99.9,
            "solarCumulativeRate": 99.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "广西",
            "windMonthRate": 96.6,
            "windCumulativeRate": 95.1,
            "solarMonthRate": 97.4,
            "solarCumulativeRate": 96.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "贵州",
            "windMonthRate": 98.9,
            "windCumulativeRate": 99.3,
            "solarMonthRate": 97.3,
            "solarCumulativeRate": 96.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "海南",
            "windMonthRate": 99.4,
            "windCumulativeRate": 99.7,
            "solarMonthRate": 97.2,
            "solarCumulativeRate": 96.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "河北",
            "windMonthRate": 83,
            "windCumulativeRate": 86.3,
            "solarMonthRate": 87.7,
            "solarCumulativeRate": 89,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "河南",
            "windMonthRate": 96.2,
            "windCumulativeRate": 96.5,
            "solarMonthRate": 98,
            "solarCumulativeRate": 98.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "黑龙江",
            "windMonthRate": 91.6,
            "windCumulativeRate": 93.5,
            "solarMonthRate": 89.6,
            "solarCumulativeRate": 92.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "湖北",
            "windMonthRate": 98.7,
            "windCumulativeRate": 98.7,
            "solarMonthRate": 95.4,
            "solarCumulativeRate": 94.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "湖南",
            "windMonthRate": 100,
            "windCumulativeRate": 99.9,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "吉林",
            "windMonthRate": 92.8,
            "windCumulativeRate": 92.9,
            "solarMonthRate": 94.5,
            "solarCumulativeRate": 96.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "江苏",
            "windMonthRate": 99.1,
            "windCumulativeRate": 98.4,
            "solarMonthRate": 99.8,
            "solarCumulativeRate": 99.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "江西",
            "windMonthRate": 99.8,
            "windCumulativeRate": 99.5,
            "solarMonthRate": 98.6,
            "solarCumulativeRate": 97.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "辽宁",
            "windMonthRate": 96.9,
            "windCumulativeRate": 96.7,
            "solarMonthRate": 97,
            "solarCumulativeRate": 97.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "蒙东",
            "windMonthRate": 90.6,
            "windCumulativeRate": 92.4,
            "solarMonthRate": 88.3,
            "solarCumulativeRate": 91.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "蒙西",
            "windMonthRate": 89.5,
            "windCumulativeRate": 90.8,
            "solarMonthRate": 83.4,
            "solarCumulativeRate": 84.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "宁夏",
            "windMonthRate": 94.5,
            "windCumulativeRate": 95.4,
            "solarMonthRate": 92.1,
            "solarCumulativeRate": 91.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "青海",
            "windMonthRate": 92.6,
            "windCumulativeRate": 92.2,
            "solarMonthRate": 88.2,
            "solarCumulativeRate": 90.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "全国",
            "windMonthRate": 92.9,
            "windCumulativeRate": 93.8,
            "solarMonthRate": 93.4,
            "solarCumulativeRate": 93.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "山东",
            "windMonthRate": 89.5,
            "windCumulativeRate": 91.6,
            "solarMonthRate": 94.5,
            "solarCumulativeRate": 95.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "山西",
            "windMonthRate": 91.7,
            "windCumulativeRate": 94.4,
            "solarMonthRate": 96.7,
            "solarCumulativeRate": 97.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "陕西",
            "windMonthRate": 91.6,
            "windCumulativeRate": 92.6,
            "solarMonthRate": 89.2,
            "solarCumulativeRate": 89,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "上海",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "四川",
            "windMonthRate": 98.8,
            "windCumulativeRate": 98.2,
            "solarMonthRate": 97.7,
            "solarCumulativeRate": 97.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "天津",
            "windMonthRate": 95,
            "windCumulativeRate": 95,
            "solarMonthRate": 91.9,
            "solarCumulativeRate": 92.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "西藏",
            "windMonthRate": 74.7,
            "windCumulativeRate": 72.5,
            "solarMonthRate": 70,
            "solarCumulativeRate": 67.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "新疆",
            "windMonthRate": 94.2,
            "windCumulativeRate": 94.2,
            "solarMonthRate": 91.9,
            "solarCumulativeRate": 90.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "云南",
            "windMonthRate": 97.3,
            "windCumulativeRate": 97.1,
            "solarMonthRate": 93.7,
            "solarCumulativeRate": 95,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-02",
            "region": "浙江",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "安徽",
            "windMonthRate": 98.3,
            "windCumulativeRate": 99.1,
            "solarMonthRate": 97.5,
            "solarCumulativeRate": 98.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "北京",
            "windMonthRate": 79,
            "windCumulativeRate": 85.3,
            "solarMonthRate": 97.7,
            "solarCumulativeRate": 98.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "重庆",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "福建",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "甘肃",
            "windMonthRate": 90,
            "windCumulativeRate": 92,
            "solarMonthRate": 89.2,
            "solarCumulativeRate": 87.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "广东",
            "windMonthRate": 98.5,
            "windCumulativeRate": 97.8,
            "solarMonthRate": 99.8,
            "solarCumulativeRate": 99.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "广西",
            "windMonthRate": 97.1,
            "windCumulativeRate": 95.9,
            "solarMonthRate": 91.7,
            "solarCumulativeRate": 94.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "贵州",
            "windMonthRate": 98,
            "windCumulativeRate": 98.7,
            "solarMonthRate": 91.9,
            "solarCumulativeRate": 94.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "海南",
            "windMonthRate": 97.5,
            "windCumulativeRate": 98.9,
            "solarMonthRate": 92.8,
            "solarCumulativeRate": 95.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "河北",
            "windMonthRate": 88.2,
            "windCumulativeRate": 87,
            "solarMonthRate": 89,
            "solarCumulativeRate": 89,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "河南",
            "windMonthRate": 96.1,
            "windCumulativeRate": 96.4,
            "solarMonthRate": 97,
            "solarCumulativeRate": 97.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "黑龙江",
            "windMonthRate": 92.5,
            "windCumulativeRate": 93.2,
            "solarMonthRate": 94.9,
            "solarCumulativeRate": 93.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "湖北",
            "windMonthRate": 99.5,
            "windCumulativeRate": 99,
            "solarMonthRate": 95.7,
            "solarCumulativeRate": 94.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "湖南",
            "windMonthRate": 98.5,
            "windCumulativeRate": 99.4,
            "solarMonthRate": 99.6,
            "solarCumulativeRate": 99.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "吉林",
            "windMonthRate": 91.1,
            "windCumulativeRate": 92.2,
            "solarMonthRate": 96.5,
            "solarCumulativeRate": 96.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "江苏",
            "windMonthRate": 97.4,
            "windCumulativeRate": 97.9,
            "solarMonthRate": 98.6,
            "solarCumulativeRate": 99.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "江西",
            "windMonthRate": 99.3,
            "windCumulativeRate": 99.4,
            "solarMonthRate": 96.8,
            "solarCumulativeRate": 97.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "辽宁",
            "windMonthRate": 93,
            "windCumulativeRate": 95.2,
            "solarMonthRate": 94.8,
            "solarCumulativeRate": 96.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "蒙东",
            "windMonthRate": 90,
            "windCumulativeRate": 91.6,
            "solarMonthRate": 91.9,
            "solarCumulativeRate": 91.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "蒙西",
            "windMonthRate": 88.7,
            "windCumulativeRate": 90,
            "solarMonthRate": 86.1,
            "solarCumulativeRate": 85,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "宁夏",
            "windMonthRate": 94.9,
            "windCumulativeRate": 95.2,
            "solarMonthRate": 92.4,
            "solarCumulativeRate": 91.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "青海",
            "windMonthRate": 89.8,
            "windCumulativeRate": 91.2,
            "solarMonthRate": 83.3,
            "solarCumulativeRate": 87.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "全国",
            "windMonthRate": 92.8,
            "windCumulativeRate": 93.4,
            "solarMonthRate": 93.6,
            "solarCumulativeRate": 93.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "山东",
            "windMonthRate": 91.8,
            "windCumulativeRate": 91.8,
            "solarMonthRate": 94.6,
            "solarCumulativeRate": 95.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "山西",
            "windMonthRate": 93.9,
            "windCumulativeRate": 94.2,
            "solarMonthRate": 98.5,
            "solarCumulativeRate": 97.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "陕西",
            "windMonthRate": 94.6,
            "windCumulativeRate": 93.4,
            "solarMonthRate": 86.7,
            "solarCumulativeRate": 88.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "上海",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "四川",
            "windMonthRate": 99.3,
            "windCumulativeRate": 98.6,
            "solarMonthRate": 98.9,
            "solarCumulativeRate": 98.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "天津",
            "windMonthRate": 97.9,
            "windCumulativeRate": 96.3,
            "solarMonthRate": 93.4,
            "solarCumulativeRate": 92.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "西藏",
            "windMonthRate": 63.3,
            "windCumulativeRate": 69.6,
            "solarMonthRate": 68.6,
            "solarCumulativeRate": 68.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "新疆",
            "windMonthRate": 87.9,
            "windCumulativeRate": 91.7,
            "solarMonthRate": 90.1,
            "solarCumulativeRate": 90.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "云南",
            "windMonthRate": 97.3,
            "windCumulativeRate": 97.2,
            "solarMonthRate": 93.8,
            "solarCumulativeRate": 94.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-03",
            "region": "浙江",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "安徽",
            "windMonthRate": 97.4,
            "windCumulativeRate": 98.6,
            "solarMonthRate": 96.3,
            "solarCumulativeRate": 97.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "北京",
            "windMonthRate": 95.9,
            "windCumulativeRate": 87.5,
            "solarMonthRate": 98.6,
            "solarCumulativeRate": 98.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "重庆",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "福建",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "甘肃",
            "windMonthRate": 93.9,
            "windCumulativeRate": 92.5,
            "solarMonthRate": 91.9,
            "solarCumulativeRate": 88.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "广东",
            "windMonthRate": 99.9,
            "windCumulativeRate": 98.1,
            "solarMonthRate": 99.9,
            "solarCumulativeRate": 99.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "广西",
            "windMonthRate": 98.2,
            "windCumulativeRate": 96.4,
            "solarMonthRate": 94.2,
            "solarCumulativeRate": 94.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "贵州",
            "windMonthRate": 99.6,
            "windCumulativeRate": 99,
            "solarMonthRate": 98.5,
            "solarCumulativeRate": 96.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "海南",
            "windMonthRate": 98.7,
            "windCumulativeRate": 98.9,
            "solarMonthRate": 96.3,
            "solarCumulativeRate": 95.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "河北",
            "windMonthRate": 89.9,
            "windCumulativeRate": 87.7,
            "solarMonthRate": 90.8,
            "solarCumulativeRate": 89.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "河南",
            "windMonthRate": 95.1,
            "windCumulativeRate": 96,
            "solarMonthRate": 97.3,
            "solarCumulativeRate": 97.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "黑龙江",
            "windMonthRate": 89.1,
            "windCumulativeRate": 92.1,
            "solarMonthRate": 92,
            "solarCumulativeRate": 93.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "湖北",
            "windMonthRate": 99.1,
            "windCumulativeRate": 99,
            "solarMonthRate": 97.7,
            "solarCumulativeRate": 95.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "湖南",
            "windMonthRate": 98.9,
            "windCumulativeRate": 99.3,
            "solarMonthRate": 99.6,
            "solarCumulativeRate": 99.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "吉林",
            "windMonthRate": 88.7,
            "windCumulativeRate": 91.4,
            "solarMonthRate": 95.1,
            "solarCumulativeRate": 96.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "江苏",
            "windMonthRate": 95.5,
            "windCumulativeRate": 97.3,
            "solarMonthRate": 97.9,
            "solarCumulativeRate": 98.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "江西",
            "windMonthRate": 99.4,
            "windCumulativeRate": 99.4,
            "solarMonthRate": 97.5,
            "solarCumulativeRate": 97.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "辽宁",
            "windMonthRate": 93.6,
            "windCumulativeRate": 94.8,
            "solarMonthRate": 96.7,
            "solarCumulativeRate": 96.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "蒙东",
            "windMonthRate": 88.8,
            "windCumulativeRate": 90.9,
            "solarMonthRate": 90,
            "solarCumulativeRate": 91.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "蒙西",
            "windMonthRate": 92.1,
            "windCumulativeRate": 90.6,
            "solarMonthRate": 88.3,
            "solarCumulativeRate": 86,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "宁夏",
            "windMonthRate": 93.6,
            "windCumulativeRate": 94.7,
            "solarMonthRate": 93,
            "solarCumulativeRate": 92.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "青海",
            "windMonthRate": 94.3,
            "windCumulativeRate": 92.1,
            "solarMonthRate": 81.9,
            "solarCumulativeRate": 86,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "全国",
            "windMonthRate": 92.4,
            "windCumulativeRate": 93.2,
            "solarMonthRate": 94,
            "solarCumulativeRate": 93.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "山东",
            "windMonthRate": 92.6,
            "windCumulativeRate": 92,
            "solarMonthRate": 94.2,
            "solarCumulativeRate": 94.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "山西",
            "windMonthRate": 93.7,
            "windCumulativeRate": 94.1,
            "solarMonthRate": 98.4,
            "solarCumulativeRate": 98,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "陕西",
            "windMonthRate": 95,
            "windCumulativeRate": 93.9,
            "solarMonthRate": 88.1,
            "solarCumulativeRate": 88.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "上海",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "四川",
            "windMonthRate": 99.7,
            "windCumulativeRate": 98.8,
            "solarMonthRate": 99.6,
            "solarCumulativeRate": 98.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "天津",
            "windMonthRate": 96.3,
            "windCumulativeRate": 96.3,
            "solarMonthRate": 91.5,
            "solarCumulativeRate": 92.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "西藏",
            "windMonthRate": 64.4,
            "windCumulativeRate": 68.8,
            "solarMonthRate": 67.8,
            "solarCumulativeRate": 68,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "新疆",
            "windMonthRate": 88.9,
            "windCumulativeRate": 90.7,
            "solarMonthRate": 88,
            "solarCumulativeRate": 89.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "云南",
            "windMonthRate": 98.4,
            "windCumulativeRate": 97.5,
            "solarMonthRate": 96.3,
            "solarCumulativeRate": 95,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-04",
            "region": "浙江",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "安徽",
            "windMonthRate": 97.3,
            "windCumulativeRate": 98.3,
            "solarMonthRate": 96.1,
            "solarCumulativeRate": 97.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "北京",
            "windMonthRate": 97.3,
            "windCumulativeRate": 88.5,
            "solarMonthRate": 99.6,
            "solarCumulativeRate": 98.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "重庆",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "福建",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "甘肃",
            "windMonthRate": 88.9,
            "windCumulativeRate": 91.6,
            "solarMonthRate": 89,
            "solarCumulativeRate": 88.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "广东",
            "windMonthRate": 99.1,
            "windCumulativeRate": 98.3,
            "solarMonthRate": 99.6,
            "solarCumulativeRate": 99.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "广西",
            "windMonthRate": 97,
            "windCumulativeRate": 96.5,
            "solarMonthRate": 96.2,
            "solarCumulativeRate": 94.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "贵州",
            "windMonthRate": 99.1,
            "windCumulativeRate": 99,
            "solarMonthRate": 96.5,
            "solarCumulativeRate": 96.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "海南",
            "windMonthRate": 99.5,
            "windCumulativeRate": 99,
            "solarMonthRate": 98.3,
            "solarCumulativeRate": 96.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "河北",
            "windMonthRate": 93.8,
            "windCumulativeRate": 88.8,
            "solarMonthRate": 92.4,
            "solarCumulativeRate": 90.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "河南",
            "windMonthRate": 95.5,
            "windCumulativeRate": 95.9,
            "solarMonthRate": 97.9,
            "solarCumulativeRate": 97.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "黑龙江",
            "windMonthRate": 89.6,
            "windCumulativeRate": 91.6,
            "solarMonthRate": 92.9,
            "solarCumulativeRate": 93,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "湖北",
            "windMonthRate": 98.7,
            "windCumulativeRate": 99,
            "solarMonthRate": 96.1,
            "solarCumulativeRate": 95.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "湖南",
            "windMonthRate": 94.3,
            "windCumulativeRate": 98.2,
            "solarMonthRate": 98,
            "solarCumulativeRate": 99.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "吉林",
            "windMonthRate": 90.3,
            "windCumulativeRate": 91.2,
            "solarMonthRate": 94.3,
            "solarCumulativeRate": 95.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "江苏",
            "windMonthRate": 95.1,
            "windCumulativeRate": 96.8,
            "solarMonthRate": 97.8,
            "solarCumulativeRate": 98.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "江西",
            "windMonthRate": 98.7,
            "windCumulativeRate": 99.2,
            "solarMonthRate": 96.2,
            "solarCumulativeRate": 97,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "辽宁",
            "windMonthRate": 90.4,
            "windCumulativeRate": 93.9,
            "solarMonthRate": 94.8,
            "solarCumulativeRate": 96.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "蒙东",
            "windMonthRate": 90.6,
            "windCumulativeRate": 90.8,
            "solarMonthRate": 88.7,
            "solarCumulativeRate": 90.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "蒙西",
            "windMonthRate": 94.8,
            "windCumulativeRate": 91.4,
            "solarMonthRate": 91.4,
            "solarCumulativeRate": 87.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "宁夏",
            "windMonthRate": 92.9,
            "windCumulativeRate": 94.3,
            "solarMonthRate": 93.2,
            "solarCumulativeRate": 92.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "青海",
            "windMonthRate": 93.2,
            "windCumulativeRate": 92.4,
            "solarMonthRate": 82.7,
            "solarCumulativeRate": 85.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "全国",
            "windMonthRate": 93.2,
            "windCumulativeRate": 93.2,
            "solarMonthRate": 94.2,
            "solarCumulativeRate": 94,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "山东",
            "windMonthRate": 93.1,
            "windCumulativeRate": 92.3,
            "solarMonthRate": 94.9,
            "solarCumulativeRate": 94.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "山西",
            "windMonthRate": 95,
            "windCumulativeRate": 94.2,
            "solarMonthRate": 98.1,
            "solarCumulativeRate": 98,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "陕西",
            "windMonthRate": 91.6,
            "windCumulativeRate": 93.4,
            "solarMonthRate": 92.4,
            "solarCumulativeRate": 89.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "上海",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "四川",
            "windMonthRate": 99.2,
            "windCumulativeRate": 98.9,
            "solarMonthRate": 99.6,
            "solarCumulativeRate": 98.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "天津",
            "windMonthRate": 99,
            "windCumulativeRate": 96.8,
            "solarMonthRate": 98,
            "solarCumulativeRate": 94,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "西藏",
            "windMonthRate": 75,
            "windCumulativeRate": 69.6,
            "solarMonthRate": 64.7,
            "solarCumulativeRate": 67.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "新疆",
            "windMonthRate": 88.2,
            "windCumulativeRate": 90,
            "solarMonthRate": 84.7,
            "solarCumulativeRate": 88.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "云南",
            "windMonthRate": 98.1,
            "windCumulativeRate": 97.5,
            "solarMonthRate": 95.3,
            "solarCumulativeRate": 95.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-05",
            "region": "浙江",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "安徽",
            "windMonthRate": 98.5,
            "windCumulativeRate": 98.3,
            "solarMonthRate": 98.5,
            "solarCumulativeRate": 97.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "北京",
            "windMonthRate": 97.9,
            "windCumulativeRate": 89.3,
            "solarMonthRate": 99.8,
            "solarCumulativeRate": 98.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "重庆",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "福建",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "甘肃",
            "windMonthRate": 92.1,
            "windCumulativeRate": 91.7,
            "solarMonthRate": 92.3,
            "solarCumulativeRate": 89.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "广东",
            "windMonthRate": 97.7,
            "windCumulativeRate": 98.2,
            "solarMonthRate": 99.9,
            "solarCumulativeRate": 99.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "广西",
            "windMonthRate": 90.8,
            "windCumulativeRate": 95.5,
            "solarMonthRate": 89.3,
            "solarCumulativeRate": 93.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "贵州",
            "windMonthRate": 99.7,
            "windCumulativeRate": 99.2,
            "solarMonthRate": 97.8,
            "solarCumulativeRate": 96.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "海南",
            "windMonthRate": 95.5,
            "windCumulativeRate": 98.1,
            "solarMonthRate": 97.7,
            "solarCumulativeRate": 96.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "河北",
            "windMonthRate": 94.6,
            "windCumulativeRate": 89.4,
            "solarMonthRate": 97.7,
            "solarCumulativeRate": 91.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "河南",
            "windMonthRate": 97.5,
            "windCumulativeRate": 96.1,
            "solarMonthRate": 99.4,
            "solarCumulativeRate": 98,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "黑龙江",
            "windMonthRate": 93.9,
            "windCumulativeRate": 91.9,
            "solarMonthRate": 95.8,
            "solarCumulativeRate": 93.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "湖北",
            "windMonthRate": 99.8,
            "windCumulativeRate": 99.1,
            "solarMonthRate": 99,
            "solarCumulativeRate": 96.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "湖南",
            "windMonthRate": 82.4,
            "windCumulativeRate": 95.5,
            "solarMonthRate": 96.1,
            "solarCumulativeRate": 98.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "吉林",
            "windMonthRate": 90.2,
            "windCumulativeRate": 91,
            "solarMonthRate": 96.4,
            "solarCumulativeRate": 95.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "江苏",
            "windMonthRate": 99.7,
            "windCumulativeRate": 97.2,
            "solarMonthRate": 100,
            "solarCumulativeRate": 98.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "江西",
            "windMonthRate": 99.9,
            "windCumulativeRate": 99.4,
            "solarMonthRate": 99.8,
            "solarCumulativeRate": 97.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "辽宁",
            "windMonthRate": 90,
            "windCumulativeRate": 93.4,
            "solarMonthRate": 95.2,
            "solarCumulativeRate": 96,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "蒙东",
            "windMonthRate": 95,
            "windCumulativeRate": 91.3,
            "solarMonthRate": 94.1,
            "solarCumulativeRate": 91.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "蒙西",
            "windMonthRate": 94.5,
            "windCumulativeRate": 91.8,
            "solarMonthRate": 91.3,
            "solarCumulativeRate": 88,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "宁夏",
            "windMonthRate": 96.2,
            "windCumulativeRate": 94.5,
            "solarMonthRate": 96.5,
            "solarCumulativeRate": 93.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "青海",
            "windMonthRate": 92,
            "windCumulativeRate": 92.3,
            "solarMonthRate": 83,
            "solarCumulativeRate": 84.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "全国",
            "windMonthRate": 94.3,
            "windCumulativeRate": 93.4,
            "solarMonthRate": 95.4,
            "solarCumulativeRate": 94.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "山东",
            "windMonthRate": 96.2,
            "windCumulativeRate": 93.6,
            "solarMonthRate": 97.3,
            "solarCumulativeRate": 95.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "山西",
            "windMonthRate": 94.6,
            "windCumulativeRate": 94.2,
            "solarMonthRate": 97.9,
            "solarCumulativeRate": 98,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "陕西",
            "windMonthRate": 95.1,
            "windCumulativeRate": 93.6,
            "solarMonthRate": 93.3,
            "solarCumulativeRate": 90,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "上海",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "四川",
            "windMonthRate": 99.5,
            "windCumulativeRate": 99,
            "solarMonthRate": 99.2,
            "solarCumulativeRate": 98.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "天津",
            "windMonthRate": 99.7,
            "windCumulativeRate": 97.2,
            "solarMonthRate": 99.5,
            "solarCumulativeRate": 95.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "西藏",
            "windMonthRate": 72,
            "windCumulativeRate": 69.8,
            "solarMonthRate": 60.2,
            "solarCumulativeRate": 66.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "新疆",
            "windMonthRate": 89.6,
            "windCumulativeRate": 89.9,
            "solarMonthRate": 82.4,
            "solarCumulativeRate": 87.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "云南",
            "windMonthRate": 97.5,
            "windCumulativeRate": 97.5,
            "solarMonthRate": 91.8,
            "solarCumulativeRate": 94.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-06",
            "region": "浙江",
            "windMonthRate": 99.9,
            "windCumulativeRate": 100,
            "solarMonthRate": 99.9,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "安徽",
            "windMonthRate": 100,
            "windCumulativeRate": 98.6,
            "solarMonthRate": 100,
            "solarCumulativeRate": 98.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "北京",
            "windMonthRate": 100,
            "windCumulativeRate": 89.9,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "重庆",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "福建",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "甘肃",
            "windMonthRate": 98,
            "windCumulativeRate": 92.7,
            "solarMonthRate": 89.4,
            "solarCumulativeRate": 89.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "广东",
            "windMonthRate": 99.7,
            "windCumulativeRate": 98.4,
            "solarMonthRate": 99.9,
            "solarCumulativeRate": 99.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "广西",
            "windMonthRate": 96,
            "windCumulativeRate": 95.6,
            "solarMonthRate": 98.3,
            "solarCumulativeRate": 94.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "贵州",
            "windMonthRate": 97.4,
            "windCumulativeRate": 98.9,
            "solarMonthRate": 94.5,
            "solarCumulativeRate": 96.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "海南",
            "windMonthRate": 96.3,
            "windCumulativeRate": 97.7,
            "solarMonthRate": 94.7,
            "solarCumulativeRate": 96.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "河北",
            "windMonthRate": 98.7,
            "windCumulativeRate": 90.2,
            "solarMonthRate": 99,
            "solarCumulativeRate": 92.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "河南",
            "windMonthRate": 99.5,
            "windCumulativeRate": 96.5,
            "solarMonthRate": 99.9,
            "solarCumulativeRate": 98.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "黑龙江",
            "windMonthRate": 92.4,
            "windCumulativeRate": 92,
            "solarMonthRate": 97.9,
            "solarCumulativeRate": 94.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "湖北",
            "windMonthRate": 99.7,
            "windCumulativeRate": 99.2,
            "solarMonthRate": 99.4,
            "solarCumulativeRate": 97.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "湖南",
            "windMonthRate": 87.4,
            "windCumulativeRate": 94.6,
            "solarMonthRate": 98.4,
            "solarCumulativeRate": 98.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "吉林",
            "windMonthRate": 94.5,
            "windCumulativeRate": 91.5,
            "solarMonthRate": 98.2,
            "solarCumulativeRate": 96.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "江苏",
            "windMonthRate": 99.6,
            "windCumulativeRate": 97.6,
            "solarMonthRate": 99.9,
            "solarCumulativeRate": 99,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "江西",
            "windMonthRate": 100,
            "windCumulativeRate": 99.4,
            "solarMonthRate": 100,
            "solarCumulativeRate": 98.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "辽宁",
            "windMonthRate": 97.3,
            "windCumulativeRate": 93.8,
            "solarMonthRate": 98.9,
            "solarCumulativeRate": 96.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "蒙东",
            "windMonthRate": 96.1,
            "windCumulativeRate": 91.7,
            "solarMonthRate": 97.5,
            "solarCumulativeRate": 92.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "蒙西",
            "windMonthRate": 97,
            "windCumulativeRate": 92.3,
            "solarMonthRate": 93,
            "solarCumulativeRate": 88.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "宁夏",
            "windMonthRate": 97.3,
            "windCumulativeRate": 94.9,
            "solarMonthRate": 96.4,
            "solarCumulativeRate": 93.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "青海",
            "windMonthRate": 92.2,
            "windCumulativeRate": 92.3,
            "solarMonthRate": 84,
            "solarCumulativeRate": 84.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "全国",
            "windMonthRate": 97,
            "windCumulativeRate": 93.8,
            "solarMonthRate": 96.4,
            "solarCumulativeRate": 94.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "山东",
            "windMonthRate": 98.8,
            "windCumulativeRate": 94.1,
            "solarMonthRate": 99,
            "solarCumulativeRate": 96.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "山西",
            "windMonthRate": 99.6,
            "windCumulativeRate": 94.7,
            "solarMonthRate": 99.8,
            "solarCumulativeRate": 98.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "陕西",
            "windMonthRate": 97.5,
            "windCumulativeRate": 94.1,
            "solarMonthRate": 94.2,
            "solarCumulativeRate": 90.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "上海",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "四川",
            "windMonthRate": 99.1,
            "windCumulativeRate": 99,
            "solarMonthRate": 98.1,
            "solarCumulativeRate": 98.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "天津",
            "windMonthRate": 100,
            "windCumulativeRate": 97.4,
            "solarMonthRate": 100,
            "solarCumulativeRate": 96.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "西藏",
            "windMonthRate": 63.3,
            "windCumulativeRate": 69.4,
            "solarMonthRate": 62,
            "solarCumulativeRate": 65.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "新疆",
            "windMonthRate": 92.8,
            "windCumulativeRate": 90.4,
            "solarMonthRate": 84.6,
            "solarCumulativeRate": 86.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "云南",
            "windMonthRate": 95.7,
            "windCumulativeRate": 97.4,
            "solarMonthRate": 93.4,
            "solarCumulativeRate": 94.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-07",
            "region": "浙江",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "安徽",
            "windMonthRate": 100,
            "windCumulativeRate": 98.7,
            "solarMonthRate": 100,
            "solarCumulativeRate": 98.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "北京",
            "windMonthRate": 100,
            "windCumulativeRate": 90.3,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "重庆",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "福建",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "甘肃",
            "windMonthRate": 98,
            "windCumulativeRate": 93.3,
            "solarMonthRate": 92.3,
            "solarCumulativeRate": 89.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "广东",
            "windMonthRate": 98.7,
            "windCumulativeRate": 98.4,
            "solarMonthRate": 99.6,
            "solarCumulativeRate": 99.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "广西",
            "windMonthRate": 96,
            "windCumulativeRate": 95.6,
            "solarMonthRate": 95.9,
            "solarCumulativeRate": 95,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "贵州",
            "windMonthRate": 99.3,
            "windCumulativeRate": 99,
            "solarMonthRate": 95.9,
            "solarCumulativeRate": 96.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "海南",
            "windMonthRate": 94.6,
            "windCumulativeRate": 96.9,
            "solarMonthRate": 95.5,
            "solarCumulativeRate": 96.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "河北",
            "windMonthRate": 98.6,
            "windCumulativeRate": 90.8,
            "solarMonthRate": 98.9,
            "solarCumulativeRate": 93.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "河南",
            "windMonthRate": 100,
            "windCumulativeRate": 96.8,
            "solarMonthRate": 99.9,
            "solarCumulativeRate": 98.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "黑龙江",
            "windMonthRate": 98.2,
            "windCumulativeRate": 92.5,
            "solarMonthRate": 99.1,
            "solarCumulativeRate": 95,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "湖北",
            "windMonthRate": 99.5,
            "windCumulativeRate": 99.2,
            "solarMonthRate": 99.1,
            "solarCumulativeRate": 97.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "湖南",
            "windMonthRate": 73.8,
            "windCumulativeRate": 92.2,
            "solarMonthRate": 95.9,
            "solarCumulativeRate": 98,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "吉林",
            "windMonthRate": 98.6,
            "windCumulativeRate": 92,
            "solarMonthRate": 99.7,
            "solarCumulativeRate": 96.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "江苏",
            "windMonthRate": 100,
            "windCumulativeRate": 97.8,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "江西",
            "windMonthRate": 100,
            "windCumulativeRate": 99.5,
            "solarMonthRate": 100,
            "solarCumulativeRate": 98.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "辽宁",
            "windMonthRate": 98.5,
            "windCumulativeRate": 94.1,
            "solarMonthRate": 99.4,
            "solarCumulativeRate": 96.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "蒙东",
            "windMonthRate": 96.5,
            "windCumulativeRate": 92,
            "solarMonthRate": 98,
            "solarCumulativeRate": 92.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "蒙西",
            "windMonthRate": 95.8,
            "windCumulativeRate": 92.6,
            "solarMonthRate": 91.2,
            "solarCumulativeRate": 89.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "宁夏",
            "windMonthRate": 99.5,
            "windCumulativeRate": 95.4,
            "solarMonthRate": 98.4,
            "solarCumulativeRate": 94.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "青海",
            "windMonthRate": 93.2,
            "windCumulativeRate": 92.4,
            "solarMonthRate": 82.4,
            "solarCumulativeRate": 84.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "全国",
            "windMonthRate": 96.6,
            "windCumulativeRate": 94.1,
            "solarMonthRate": 96.4,
            "solarCumulativeRate": 94.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "山东",
            "windMonthRate": 99.8,
            "windCumulativeRate": 94.4,
            "solarMonthRate": 99.5,
            "solarCumulativeRate": 96.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "山西",
            "windMonthRate": 99.5,
            "windCumulativeRate": 95.1,
            "solarMonthRate": 99.6,
            "solarCumulativeRate": 98.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "陕西",
            "windMonthRate": 97.6,
            "windCumulativeRate": 94.5,
            "solarMonthRate": 93.8,
            "solarCumulativeRate": 91.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "上海",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "四川",
            "windMonthRate": 99.2,
            "windCumulativeRate": 99,
            "solarMonthRate": 98.8,
            "solarCumulativeRate": 98.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "天津",
            "windMonthRate": 100,
            "windCumulativeRate": 97.5,
            "solarMonthRate": 100,
            "solarCumulativeRate": 96.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "西藏",
            "windMonthRate": 67.8,
            "windCumulativeRate": 69.3,
            "solarMonthRate": 60.5,
            "solarCumulativeRate": 64.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "新疆",
            "windMonthRate": 91.8,
            "windCumulativeRate": 90.6,
            "solarMonthRate": 85.6,
            "solarCumulativeRate": 86.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "云南",
            "windMonthRate": 94.5,
            "windCumulativeRate": 97.3,
            "solarMonthRate": 91.5,
            "solarCumulativeRate": 94,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-08",
            "region": "浙江",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "安徽",
            "windMonthRate": 100,
            "windCumulativeRate": 98.8,
            "solarMonthRate": 100,
            "solarCumulativeRate": 98.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "北京",
            "windMonthRate": 100,
            "windCumulativeRate": 90.7,
            "solarMonthRate": 99.9,
            "solarCumulativeRate": 99.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "重庆",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "福建",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "甘肃",
            "windMonthRate": 97,
            "windCumulativeRate": 93.7,
            "solarMonthRate": 90.4,
            "solarCumulativeRate": 89.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "广东",
            "windMonthRate": 94.4,
            "windCumulativeRate": 98.1,
            "solarMonthRate": 98.4,
            "solarCumulativeRate": 99.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "广西",
            "windMonthRate": 98.6,
            "windCumulativeRate": 95.9,
            "solarMonthRate": 99.2,
            "solarCumulativeRate": 95.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "贵州",
            "windMonthRate": 99.5,
            "windCumulativeRate": 99.1,
            "solarMonthRate": 95.4,
            "solarCumulativeRate": 96,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "海南",
            "windMonthRate": 100,
            "windCumulativeRate": 97.4,
            "solarMonthRate": 99.6,
            "solarCumulativeRate": 96.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "河北",
            "windMonthRate": 97.6,
            "windCumulativeRate": 91.3,
            "solarMonthRate": 96.1,
            "solarCumulativeRate": 93.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "河南",
            "windMonthRate": 99.7,
            "windCumulativeRate": 97,
            "solarMonthRate": 99,
            "solarCumulativeRate": 98.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "黑龙江",
            "windMonthRate": 95,
            "windCumulativeRate": 92.8,
            "solarMonthRate": 95.1,
            "solarCumulativeRate": 95,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "湖北",
            "windMonthRate": 92.6,
            "windCumulativeRate": 98.5,
            "solarMonthRate": 97.2,
            "solarCumulativeRate": 97.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "湖南",
            "windMonthRate": 92.6,
            "windCumulativeRate": 92.3,
            "solarMonthRate": 99.5,
            "solarCumulativeRate": 98.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "吉林",
            "windMonthRate": 91.1,
            "windCumulativeRate": 91.9,
            "solarMonthRate": 95.9,
            "solarCumulativeRate": 96.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "江苏",
            "windMonthRate": 99.4,
            "windCumulativeRate": 97.9,
            "solarMonthRate": 99.9,
            "solarCumulativeRate": 99.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "江西",
            "windMonthRate": 100,
            "windCumulativeRate": 99.6,
            "solarMonthRate": 99.7,
            "solarCumulativeRate": 98.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "辽宁",
            "windMonthRate": 95.9,
            "windCumulativeRate": 94.2,
            "solarMonthRate": 97.8,
            "solarCumulativeRate": 97,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "蒙东",
            "windMonthRate": 92,
            "windCumulativeRate": 92,
            "solarMonthRate": 91.8,
            "solarCumulativeRate": 92.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "蒙西",
            "windMonthRate": 94.5,
            "windCumulativeRate": 92.8,
            "solarMonthRate": 95.1,
            "solarCumulativeRate": 89.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "宁夏",
            "windMonthRate": 97,
            "windCumulativeRate": 95.6,
            "solarMonthRate": 94.1,
            "solarCumulativeRate": 94.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "青海",
            "windMonthRate": 92.5,
            "windCumulativeRate": 92.4,
            "solarMonthRate": 78.8,
            "solarCumulativeRate": 83.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "全国",
            "windMonthRate": 95.4,
            "windCumulativeRate": 94.2,
            "solarMonthRate": 95,
            "solarCumulativeRate": 95,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "山东",
            "windMonthRate": 96.9,
            "windCumulativeRate": 94.6,
            "solarMonthRate": 96.6,
            "solarCumulativeRate": 96.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "山西",
            "windMonthRate": 96.2,
            "windCumulativeRate": 95.1,
            "solarMonthRate": 97.8,
            "solarCumulativeRate": 98.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "陕西",
            "windMonthRate": 97.9,
            "windCumulativeRate": 94.8,
            "solarMonthRate": 92.6,
            "solarCumulativeRate": 91.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "上海",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "四川",
            "windMonthRate": 99.5,
            "windCumulativeRate": 99,
            "solarMonthRate": 98.7,
            "solarCumulativeRate": 98.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "天津",
            "windMonthRate": 100,
            "windCumulativeRate": 97.7,
            "solarMonthRate": 99.7,
            "solarCumulativeRate": 97,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "西藏",
            "windMonthRate": 73.2,
            "windCumulativeRate": 69.7,
            "solarMonthRate": 69,
            "solarCumulativeRate": 65.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "新疆",
            "windMonthRate": 91.3,
            "windCumulativeRate": 90.7,
            "solarMonthRate": 85.9,
            "solarCumulativeRate": 86.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "云南",
            "windMonthRate": 94.1,
            "windCumulativeRate": 97.1,
            "solarMonthRate": 91.6,
            "solarCumulativeRate": 93.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-09",
            "region": "浙江",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "安徽",
            "windMonthRate": 99.8,
            "windCumulativeRate": 98.8,
            "solarMonthRate": 98.7,
            "solarCumulativeRate": 98.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "北京",
            "windMonthRate": 99.2,
            "windCumulativeRate": 91.3,
            "solarMonthRate": 99.9,
            "solarCumulativeRate": 99.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "重庆",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "福建",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "甘肃",
            "windMonthRate": 94.3,
            "windCumulativeRate": 93.7,
            "solarMonthRate": 88.1,
            "solarCumulativeRate": 89.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "广东",
            "windMonthRate": 91.1,
            "windCumulativeRate": 97.2,
            "solarMonthRate": 97.8,
            "solarCumulativeRate": 99.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "广西",
            "windMonthRate": 95.3,
            "windCumulativeRate": 95.8,
            "solarMonthRate": 98.1,
            "solarCumulativeRate": 95.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "贵州",
            "windMonthRate": 99.5,
            "windCumulativeRate": 99.1,
            "solarMonthRate": 96.3,
            "solarCumulativeRate": 96,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "海南",
            "windMonthRate": 100,
            "windCumulativeRate": 97.9,
            "solarMonthRate": 99.6,
            "solarCumulativeRate": 96.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "河北",
            "windMonthRate": 98.9,
            "windCumulativeRate": 91.8,
            "solarMonthRate": 96.4,
            "solarCumulativeRate": 94.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "河南",
            "windMonthRate": 99.3,
            "windCumulativeRate": 97.2,
            "solarMonthRate": 99.9,
            "solarCumulativeRate": 98.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "黑龙江",
            "windMonthRate": 96.6,
            "windCumulativeRate": 93.3,
            "solarMonthRate": 96.4,
            "solarCumulativeRate": 95.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "湖北",
            "windMonthRate": 92.8,
            "windCumulativeRate": 97.9,
            "solarMonthRate": 95.6,
            "solarCumulativeRate": 97.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "湖南",
            "windMonthRate": 96.2,
            "windCumulativeRate": 92.7,
            "solarMonthRate": 98.1,
            "solarCumulativeRate": 98.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "吉林",
            "windMonthRate": 96.4,
            "windCumulativeRate": 92.3,
            "solarMonthRate": 98.4,
            "solarCumulativeRate": 96.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "江苏",
            "windMonthRate": 99.6,
            "windCumulativeRate": 98.1,
            "solarMonthRate": 99.8,
            "solarCumulativeRate": 99.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "江西",
            "windMonthRate": 99.7,
            "windCumulativeRate": 99.6,
            "solarMonthRate": 99.8,
            "solarCumulativeRate": 98.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "辽宁",
            "windMonthRate": 95.4,
            "windCumulativeRate": 94.4,
            "solarMonthRate": 97.3,
            "solarCumulativeRate": 97,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "蒙东",
            "windMonthRate": 95.6,
            "windCumulativeRate": 92.4,
            "solarMonthRate": 93.1,
            "solarCumulativeRate": 92.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "蒙西",
            "windMonthRate": 96,
            "windCumulativeRate": 93.1,
            "solarMonthRate": 96.2,
            "solarCumulativeRate": 90.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "宁夏",
            "windMonthRate": 98.4,
            "windCumulativeRate": 95.8,
            "solarMonthRate": 95.5,
            "solarCumulativeRate": 94.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "青海",
            "windMonthRate": 95.3,
            "windCumulativeRate": 92.7,
            "solarMonthRate": 83.3,
            "solarCumulativeRate": 83.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "全国",
            "windMonthRate": 96.4,
            "windCumulativeRate": 94.4,
            "solarMonthRate": 94.8,
            "solarCumulativeRate": 94.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "山东",
            "windMonthRate": 99.1,
            "windCumulativeRate": 95,
            "solarMonthRate": 98.6,
            "solarCumulativeRate": 96.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "山西",
            "windMonthRate": 96.7,
            "windCumulativeRate": 95.2,
            "solarMonthRate": 97.7,
            "solarCumulativeRate": 98.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "陕西",
            "windMonthRate": 99.1,
            "windCumulativeRate": 95.1,
            "solarMonthRate": 94.2,
            "solarCumulativeRate": 91.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "上海",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "四川",
            "windMonthRate": 98.9,
            "windCumulativeRate": 99,
            "solarMonthRate": 97.9,
            "solarCumulativeRate": 98.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "天津",
            "windMonthRate": 99.9,
            "windCumulativeRate": 97.8,
            "solarMonthRate": 99.1,
            "solarCumulativeRate": 97.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "西藏",
            "windMonthRate": 72.6,
            "windCumulativeRate": 70,
            "solarMonthRate": 72.2,
            "solarCumulativeRate": 66.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "新疆",
            "windMonthRate": 92.7,
            "windCumulativeRate": 90.9,
            "solarMonthRate": 83.5,
            "solarCumulativeRate": 86.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "云南",
            "windMonthRate": 96.3,
            "windCumulativeRate": 97,
            "solarMonthRate": 90.2,
            "solarCumulativeRate": 93.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-10",
            "region": "浙江",
            "windMonthRate": 96.8,
            "windCumulativeRate": 99.6,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "安徽",
            "windMonthRate": 99.6,
            "windCumulativeRate": 98.9,
            "solarMonthRate": 98.2,
            "solarCumulativeRate": 98.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "北京",
            "windMonthRate": 94.1,
            "windCumulativeRate": 91.6,
            "solarMonthRate": 99.7,
            "solarCumulativeRate": 99.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "重庆",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "福建",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "甘肃",
            "windMonthRate": 91.2,
            "windCumulativeRate": 93.5,
            "solarMonthRate": 87.9,
            "solarCumulativeRate": 89.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "广东",
            "windMonthRate": 100,
            "windCumulativeRate": 98.5,
            "solarMonthRate": 99.9,
            "solarCumulativeRate": 99.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "广西",
            "windMonthRate": 97,
            "windCumulativeRate": 96,
            "solarMonthRate": 98.3,
            "solarCumulativeRate": 96.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "贵州",
            "windMonthRate": 99.2,
            "windCumulativeRate": 99.1,
            "solarMonthRate": 95.7,
            "solarCumulativeRate": 96,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "海南",
            "windMonthRate": 92.5,
            "windCumulativeRate": 96.9,
            "solarMonthRate": 99.6,
            "solarCumulativeRate": 97.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "河北",
            "windMonthRate": 91.1,
            "windCumulativeRate": 91.7,
            "solarMonthRate": 94.5,
            "solarCumulativeRate": 94.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "河南",
            "windMonthRate": 85.9,
            "windCumulativeRate": 96,
            "solarMonthRate": 95.9,
            "solarCumulativeRate": 98.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "黑龙江",
            "windMonthRate": 96.9,
            "windCumulativeRate": 93.8,
            "solarMonthRate": 95.6,
            "solarCumulativeRate": 95.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "湖北",
            "windMonthRate": 97.7,
            "windCumulativeRate": 97.9,
            "solarMonthRate": 93.8,
            "solarCumulativeRate": 97,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "湖南",
            "windMonthRate": 97,
            "windCumulativeRate": 93.1,
            "solarMonthRate": 96,
            "solarCumulativeRate": 98,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "吉林",
            "windMonthRate": 91.3,
            "windCumulativeRate": 92.2,
            "solarMonthRate": 96.3,
            "solarCumulativeRate": 96.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "江苏",
            "windMonthRate": 98.6,
            "windCumulativeRate": 98.1,
            "solarMonthRate": 99.6,
            "solarCumulativeRate": 99.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "江西",
            "windMonthRate": 99.9,
            "windCumulativeRate": 99.6,
            "solarMonthRate": 99.8,
            "solarCumulativeRate": 98.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "辽宁",
            "windMonthRate": 88.7,
            "windCumulativeRate": 93.6,
            "solarMonthRate": 94.1,
            "solarCumulativeRate": 96.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "蒙东",
            "windMonthRate": 94,
            "windCumulativeRate": 92.6,
            "solarMonthRate": 93.9,
            "solarCumulativeRate": 92.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "蒙西",
            "windMonthRate": 87,
            "windCumulativeRate": 92.1,
            "solarMonthRate": 90.3,
            "solarCumulativeRate": 90.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "宁夏",
            "windMonthRate": 94.6,
            "windCumulativeRate": 95.6,
            "solarMonthRate": 90.1,
            "solarCumulativeRate": 94,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "青海",
            "windMonthRate": 92.9,
            "windCumulativeRate": 92.7,
            "solarMonthRate": 82,
            "solarCumulativeRate": 83.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "全国",
            "windMonthRate": 93.1,
            "windCumulativeRate": 94.3,
            "solarMonthRate": 93.7,
            "solarCumulativeRate": 94.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "山东",
            "windMonthRate": 99.1,
            "windCumulativeRate": 95.4,
            "solarMonthRate": 98.3,
            "solarCumulativeRate": 97,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "山西",
            "windMonthRate": 91.7,
            "windCumulativeRate": 94.7,
            "solarMonthRate": 94.7,
            "solarCumulativeRate": 98,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "陕西",
            "windMonthRate": 95.6,
            "windCumulativeRate": 95.1,
            "solarMonthRate": 87.4,
            "solarCumulativeRate": 91.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "上海",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "四川",
            "windMonthRate": 96.5,
            "windCumulativeRate": 98.8,
            "solarMonthRate": 98.6,
            "solarCumulativeRate": 98.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "天津",
            "windMonthRate": 96.2,
            "windCumulativeRate": 97.6,
            "solarMonthRate": 94.2,
            "solarCumulativeRate": 96.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "西藏",
            "windMonthRate": 65.7,
            "windCumulativeRate": 69.3,
            "solarMonthRate": 63.8,
            "solarCumulativeRate": 65.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "新疆",
            "windMonthRate": 90.9,
            "windCumulativeRate": 90.9,
            "solarMonthRate": 86.2,
            "solarCumulativeRate": 86.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "云南",
            "windMonthRate": 97.6,
            "windCumulativeRate": 97.1,
            "solarMonthRate": 89.2,
            "solarCumulativeRate": 93,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-11",
            "region": "浙江",
            "windMonthRate": 98.9,
            "windCumulativeRate": 99.5,
            "solarMonthRate": 99.9,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "安徽",
            "windMonthRate": 99.6,
            "windCumulativeRate": 99,
            "solarMonthRate": 97.8,
            "solarCumulativeRate": 98.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "北京",
            "windMonthRate": 97.8,
            "windCumulativeRate": 92.4,
            "solarMonthRate": 99.8,
            "solarCumulativeRate": 99.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "重庆",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "福建",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "甘肃",
            "windMonthRate": 95.8,
            "windCumulativeRate": 93.7,
            "solarMonthRate": 89.7,
            "solarCumulativeRate": 89.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "广东",
            "windMonthRate": 99.9,
            "windCumulativeRate": 98.6,
            "solarMonthRate": 100,
            "solarCumulativeRate": 99.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "广西",
            "windMonthRate": 98.6,
            "windCumulativeRate": 96.2,
            "solarMonthRate": 99.4,
            "solarCumulativeRate": 96.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "贵州",
            "windMonthRate": 99.4,
            "windCumulativeRate": 99.2,
            "solarMonthRate": 97,
            "solarCumulativeRate": 96.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "海南",
            "windMonthRate": 93,
            "windCumulativeRate": 96.4,
            "solarMonthRate": 99.4,
            "solarCumulativeRate": 97.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "河北",
            "windMonthRate": 94.1,
            "windCumulativeRate": 92,
            "solarMonthRate": 96.2,
            "solarCumulativeRate": 94.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "河南",
            "windMonthRate": 89.6,
            "windCumulativeRate": 95.3,
            "solarMonthRate": 96.4,
            "solarCumulativeRate": 98.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "黑龙江",
            "windMonthRate": 94,
            "windCumulativeRate": 93.8,
            "solarMonthRate": 93.1,
            "solarCumulativeRate": 95.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "湖北",
            "windMonthRate": 99.7,
            "windCumulativeRate": 92.1,
            "solarMonthRate": 97.8,
            "solarCumulativeRate": 97,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "湖南",
            "windMonthRate": 96,
            "windCumulativeRate": 93.4,
            "solarMonthRate": 98.6,
            "solarCumulativeRate": 98,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "吉林",
            "windMonthRate": 88.2,
            "windCumulativeRate": 91.8,
            "solarMonthRate": 95.9,
            "solarCumulativeRate": 96.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "江苏",
            "windMonthRate": 99.3,
            "windCumulativeRate": 98.3,
            "solarMonthRate": 99.9,
            "solarCumulativeRate": 99.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "江西",
            "windMonthRate": 100,
            "windCumulativeRate": 99.6,
            "solarMonthRate": 99.8,
            "solarCumulativeRate": 98.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "辽宁",
            "windMonthRate": 87.8,
            "windCumulativeRate": 93,
            "solarMonthRate": 93.1,
            "solarCumulativeRate": 96.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "蒙东",
            "windMonthRate": 94.3,
            "windCumulativeRate": 92.8,
            "solarMonthRate": 91.2,
            "solarCumulativeRate": 92.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "蒙西",
            "windMonthRate": 89.4,
            "windCumulativeRate": 91.8,
            "solarMonthRate": 92.3,
            "solarCumulativeRate": 90.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "宁夏",
            "windMonthRate": 95.6,
            "windCumulativeRate": 95.6,
            "solarMonthRate": 92.5,
            "solarCumulativeRate": 93.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "青海",
            "windMonthRate": 94,
            "windCumulativeRate": 92.8,
            "solarMonthRate": 83.2,
            "solarCumulativeRate": 83.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "全国",
            "windMonthRate": 94.3,
            "windCumulativeRate": 94.3,
            "solarMonthRate": 94.6,
            "solarCumulativeRate": 94.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "山东",
            "windMonthRate": 97.9,
            "windCumulativeRate": 95.7,
            "solarMonthRate": 96.3,
            "solarCumulativeRate": 96.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "山西",
            "windMonthRate": 92.2,
            "windCumulativeRate": 94.4,
            "solarMonthRate": 95.6,
            "solarCumulativeRate": 97.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "陕西",
            "windMonthRate": 96.7,
            "windCumulativeRate": 95.3,
            "solarMonthRate": 89.4,
            "solarCumulativeRate": 91,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "上海",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "四川",
            "windMonthRate": 94.3,
            "windCumulativeRate": 98.4,
            "solarMonthRate": 98.2,
            "solarCumulativeRate": 98.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "天津",
            "windMonthRate": 96.9,
            "windCumulativeRate": 97.6,
            "solarMonthRate": 96.4,
            "solarCumulativeRate": 96.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "西藏",
            "windMonthRate": 61.8,
            "windCumulativeRate": 68.6,
            "solarMonthRate": 55.6,
            "solarCumulativeRate": 64.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "新疆",
            "windMonthRate": 92.2,
            "windCumulativeRate": 91,
            "solarMonthRate": 89.4,
            "solarCumulativeRate": 86.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "云南",
            "windMonthRate": 98.2,
            "windCumulativeRate": 97.2,
            "solarMonthRate": 93.8,
            "solarCumulativeRate": 93.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2025-12",
            "region": "浙江",
            "windMonthRate": 98.6,
            "windCumulativeRate": 99.5,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "安徽",
            "windMonthRate": 99.5,
            "windCumulativeRate": 99.5,
            "solarMonthRate": 99,
            "solarCumulativeRate": 99,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "北京",
            "windMonthRate": 99.5,
            "windCumulativeRate": 99.5,
            "solarMonthRate": 99.9,
            "solarCumulativeRate": 99.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "重庆",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "福建",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "甘肃",
            "windMonthRate": 92.2,
            "windCumulativeRate": 92.2,
            "solarMonthRate": 87.3,
            "solarCumulativeRate": 87.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "广东",
            "windMonthRate": 98.5,
            "windCumulativeRate": 98.5,
            "solarMonthRate": 99.3,
            "solarCumulativeRate": 99.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "广西",
            "windMonthRate": 95.8,
            "windCumulativeRate": 95.8,
            "solarMonthRate": 92.6,
            "solarCumulativeRate": 92.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "贵州",
            "windMonthRate": 99,
            "windCumulativeRate": 99,
            "solarMonthRate": 93.6,
            "solarCumulativeRate": 93.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "海南",
            "windMonthRate": 87.3,
            "windCumulativeRate": 87.3,
            "solarMonthRate": 85.9,
            "solarCumulativeRate": 85.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "河北",
            "windMonthRate": 93.5,
            "windCumulativeRate": 93.5,
            "solarMonthRate": 96.3,
            "solarCumulativeRate": 96.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "河南",
            "windMonthRate": 93.4,
            "windCumulativeRate": 93.4,
            "solarMonthRate": 97.1,
            "solarCumulativeRate": 97.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "黑龙江",
            "windMonthRate": 98.1,
            "windCumulativeRate": 98.1,
            "solarMonthRate": 99.2,
            "solarCumulativeRate": 99.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "湖北",
            "windMonthRate": 99.7,
            "windCumulativeRate": 99.7,
            "solarMonthRate": 97.4,
            "solarCumulativeRate": 97.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "湖南",
            "windMonthRate": 99.5,
            "windCumulativeRate": 99.5,
            "solarMonthRate": 99.4,
            "solarCumulativeRate": 99.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "吉林",
            "windMonthRate": 94.3,
            "windCumulativeRate": 94.3,
            "solarMonthRate": 97.7,
            "solarCumulativeRate": 97.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "江苏",
            "windMonthRate": 99.7,
            "windCumulativeRate": 99.7,
            "solarMonthRate": 99.8,
            "solarCumulativeRate": 99.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "江西",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "辽宁",
            "windMonthRate": 95.1,
            "windCumulativeRate": 95.1,
            "solarMonthRate": 97.9,
            "solarCumulativeRate": 97.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "蒙东",
            "windMonthRate": 95.7,
            "windCumulativeRate": 95.7,
            "solarMonthRate": 92.9,
            "solarCumulativeRate": 92.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "蒙西",
            "windMonthRate": 89.8,
            "windCumulativeRate": 89.8,
            "solarMonthRate": 94.1,
            "solarCumulativeRate": 94.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "宁夏",
            "windMonthRate": 92.4,
            "windCumulativeRate": 92.4,
            "solarMonthRate": 91.2,
            "solarCumulativeRate": 91.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "青海",
            "windMonthRate": 93.6,
            "windCumulativeRate": 93.6,
            "solarMonthRate": 84.7,
            "solarCumulativeRate": 84.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "全国",
            "windMonthRate": 94.5,
            "windCumulativeRate": 94.5,
            "solarMonthRate": 94.3,
            "solarCumulativeRate": 94.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "山东",
            "windMonthRate": 97,
            "windCumulativeRate": 97,
            "solarMonthRate": 98.7,
            "solarCumulativeRate": 98.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "山西",
            "windMonthRate": 90.6,
            "windCumulativeRate": 90.6,
            "solarMonthRate": 94.7,
            "solarCumulativeRate": 94.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "陕西",
            "windMonthRate": 95,
            "windCumulativeRate": 95,
            "solarMonthRate": 92.6,
            "solarCumulativeRate": 92.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "上海",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "四川",
            "windMonthRate": 97.6,
            "windCumulativeRate": 97.6,
            "solarMonthRate": 96.5,
            "solarCumulativeRate": 96.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "天津",
            "windMonthRate": 99.8,
            "windCumulativeRate": 99.8,
            "solarMonthRate": 99.2,
            "solarCumulativeRate": 99.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "西藏",
            "windMonthRate": 57.9,
            "windCumulativeRate": 57.9,
            "solarMonthRate": 55.3,
            "solarCumulativeRate": 55.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "新疆",
            "windMonthRate": 90.9,
            "windCumulativeRate": 90.9,
            "solarMonthRate": 88.7,
            "solarCumulativeRate": 88.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "云南",
            "windMonthRate": 97,
            "windCumulativeRate": 97,
            "solarMonthRate": 88.4,
            "solarCumulativeRate": 88.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-01",
            "region": "浙江",
            "windMonthRate": 99.9,
            "windCumulativeRate": 99.9,
            "solarMonthRate": 99.9,
            "solarCumulativeRate": 99.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "安徽",
            "windMonthRate": null,
            "windCumulativeRate": 98.2,
            "solarMonthRate": null,
            "solarCumulativeRate": 95,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "北京",
            "windMonthRate": null,
            "windCumulativeRate": 92.6,
            "solarMonthRate": null,
            "solarCumulativeRate": 99.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "重庆",
            "windMonthRate": null,
            "windCumulativeRate": 100,
            "solarMonthRate": null,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "福建",
            "windMonthRate": null,
            "windCumulativeRate": 100,
            "solarMonthRate": null,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "甘肃",
            "windMonthRate": null,
            "windCumulativeRate": 90.5,
            "solarMonthRate": null,
            "solarCumulativeRate": 82.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "广东",
            "windMonthRate": null,
            "windCumulativeRate": 98.4,
            "solarMonthRate": null,
            "solarCumulativeRate": 95.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "广西",
            "windMonthRate": null,
            "windCumulativeRate": 95.8,
            "solarMonthRate": null,
            "solarCumulativeRate": 92.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "贵州",
            "windMonthRate": null,
            "windCumulativeRate": 98.4,
            "solarMonthRate": null,
            "solarCumulativeRate": 90,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "海南",
            "windMonthRate": null,
            "windCumulativeRate": 84.8,
            "solarMonthRate": null,
            "solarCumulativeRate": 84.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "河北",
            "windMonthRate": null,
            "windCumulativeRate": 86.2,
            "solarMonthRate": null,
            "solarCumulativeRate": 89.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "河南",
            "windMonthRate": null,
            "windCumulativeRate": 87.4,
            "solarMonthRate": null,
            "solarCumulativeRate": 96.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "黑龙江",
            "windMonthRate": null,
            "windCumulativeRate": 95.9,
            "solarMonthRate": null,
            "solarCumulativeRate": 96.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "湖北",
            "windMonthRate": null,
            "windCumulativeRate": 98.9,
            "solarMonthRate": null,
            "solarCumulativeRate": 95.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "湖南",
            "windMonthRate": null,
            "windCumulativeRate": 95.5,
            "solarMonthRate": null,
            "solarCumulativeRate": 97.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "吉林",
            "windMonthRate": null,
            "windCumulativeRate": 91.8,
            "solarMonthRate": null,
            "solarCumulativeRate": 96.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "江苏",
            "windMonthRate": null,
            "windCumulativeRate": 97.4,
            "solarMonthRate": null,
            "solarCumulativeRate": 97.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "江西",
            "windMonthRate": null,
            "windCumulativeRate": 98.9,
            "solarMonthRate": null,
            "solarCumulativeRate": 97.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "辽宁",
            "windMonthRate": null,
            "windCumulativeRate": 90.5,
            "solarMonthRate": null,
            "solarCumulativeRate": 95.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "蒙东",
            "windMonthRate": null,
            "windCumulativeRate": 93.3,
            "solarMonthRate": null,
            "solarCumulativeRate": 88.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "蒙西",
            "windMonthRate": null,
            "windCumulativeRate": 84.4,
            "solarMonthRate": null,
            "solarCumulativeRate": 90.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "宁夏",
            "windMonthRate": null,
            "windCumulativeRate": 89.8,
            "solarMonthRate": null,
            "solarCumulativeRate": 88.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "青海",
            "windMonthRate": null,
            "windCumulativeRate": 91.9,
            "solarMonthRate": null,
            "solarCumulativeRate": 78.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "全国",
            "windMonthRate": null,
            "windCumulativeRate": 91.5,
            "solarMonthRate": null,
            "solarCumulativeRate": 90.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "山东",
            "windMonthRate": null,
            "windCumulativeRate": 96.6,
            "solarMonthRate": null,
            "solarCumulativeRate": 95.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "山西",
            "windMonthRate": null,
            "windCumulativeRate": 90.3,
            "solarMonthRate": null,
            "solarCumulativeRate": 90.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "陕西",
            "windMonthRate": null,
            "windCumulativeRate": 93.9,
            "solarMonthRate": null,
            "solarCumulativeRate": 87.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "上海",
            "windMonthRate": null,
            "windCumulativeRate": 100,
            "solarMonthRate": null,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "四川",
            "windMonthRate": null,
            "windCumulativeRate": 96.9,
            "solarMonthRate": null,
            "solarCumulativeRate": 97.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "天津",
            "windMonthRate": null,
            "windCumulativeRate": 94.6,
            "solarMonthRate": null,
            "solarCumulativeRate": 91.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "西藏",
            "windMonthRate": null,
            "windCumulativeRate": 67.5,
            "solarMonthRate": null,
            "solarCumulativeRate": 60.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "新疆",
            "windMonthRate": null,
            "windCumulativeRate": 88.7,
            "solarMonthRate": null,
            "solarCumulativeRate": 85.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "云南",
            "windMonthRate": null,
            "windCumulativeRate": 93,
            "solarMonthRate": null,
            "solarCumulativeRate": 84.7,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-02",
            "region": "浙江",
            "windMonthRate": null,
            "windCumulativeRate": 98.9,
            "solarMonthRate": null,
            "solarCumulativeRate": 97.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "安徽",
            "windMonthRate": null,
            "windCumulativeRate": 98.4,
            "solarMonthRate": null,
            "solarCumulativeRate": 95,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "北京",
            "windMonthRate": null,
            "windCumulativeRate": 92.7,
            "solarMonthRate": null,
            "solarCumulativeRate": 99.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "重庆",
            "windMonthRate": null,
            "windCumulativeRate": 100,
            "solarMonthRate": null,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "福建",
            "windMonthRate": null,
            "windCumulativeRate": 100,
            "solarMonthRate": null,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "甘肃",
            "windMonthRate": null,
            "windCumulativeRate": 90.8,
            "solarMonthRate": null,
            "solarCumulativeRate": 82.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "广东",
            "windMonthRate": null,
            "windCumulativeRate": 98.2,
            "solarMonthRate": null,
            "solarCumulativeRate": 96.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "广西",
            "windMonthRate": null,
            "windCumulativeRate": 95.9,
            "solarMonthRate": null,
            "solarCumulativeRate": 94,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "贵州",
            "windMonthRate": null,
            "windCumulativeRate": 98.6,
            "solarMonthRate": null,
            "solarCumulativeRate": 91,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "海南",
            "windMonthRate": null,
            "windCumulativeRate": 86.5,
            "solarMonthRate": null,
            "solarCumulativeRate": 86.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "河北",
            "windMonthRate": null,
            "windCumulativeRate": 87.7,
            "solarMonthRate": null,
            "solarCumulativeRate": 90,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "河南",
            "windMonthRate": null,
            "windCumulativeRate": 89.7,
            "solarMonthRate": null,
            "solarCumulativeRate": 96.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "黑龙江",
            "windMonthRate": null,
            "windCumulativeRate": 95.9,
            "solarMonthRate": null,
            "solarCumulativeRate": 96.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "湖北",
            "windMonthRate": null,
            "windCumulativeRate": 99,
            "solarMonthRate": null,
            "solarCumulativeRate": 95.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "湖南",
            "windMonthRate": null,
            "windCumulativeRate": 93,
            "solarMonthRate": null,
            "solarCumulativeRate": 95.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "吉林",
            "windMonthRate": null,
            "windCumulativeRate": 91,
            "solarMonthRate": null,
            "solarCumulativeRate": 95.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "江苏",
            "windMonthRate": null,
            "windCumulativeRate": 97.7,
            "solarMonthRate": null,
            "solarCumulativeRate": 98.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "江西",
            "windMonthRate": null,
            "windCumulativeRate": 99.2,
            "solarMonthRate": null,
            "solarCumulativeRate": 98.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "辽宁",
            "windMonthRate": null,
            "windCumulativeRate": 92.4,
            "solarMonthRate": null,
            "solarCumulativeRate": 95.9,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "蒙东",
            "windMonthRate": null,
            "windCumulativeRate": 93.7,
            "solarMonthRate": null,
            "solarCumulativeRate": 90.1,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "蒙西",
            "windMonthRate": null,
            "windCumulativeRate": 85,
            "solarMonthRate": null,
            "solarCumulativeRate": 90.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "宁夏",
            "windMonthRate": null,
            "windCumulativeRate": 90.5,
            "solarMonthRate": null,
            "solarCumulativeRate": 89.5,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "青海",
            "windMonthRate": null,
            "windCumulativeRate": 92,
            "solarMonthRate": null,
            "solarCumulativeRate": 76.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "全国",
            "windMonthRate": null,
            "windCumulativeRate": 91.9,
            "solarMonthRate": null,
            "solarCumulativeRate": 91.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "山东",
            "windMonthRate": null,
            "windCumulativeRate": 97.1,
            "solarMonthRate": null,
            "solarCumulativeRate": 96.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "山西",
            "windMonthRate": null,
            "windCumulativeRate": 90.8,
            "solarMonthRate": null,
            "solarCumulativeRate": 91,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "陕西",
            "windMonthRate": null,
            "windCumulativeRate": 94.5,
            "solarMonthRate": null,
            "solarCumulativeRate": 89.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "上海",
            "windMonthRate": null,
            "windCumulativeRate": 100,
            "solarMonthRate": null,
            "solarCumulativeRate": 100,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "四川",
            "windMonthRate": null,
            "windCumulativeRate": 97.4,
            "solarMonthRate": null,
            "solarCumulativeRate": 97.6,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "天津",
            "windMonthRate": null,
            "windCumulativeRate": 95.7,
            "solarMonthRate": null,
            "solarCumulativeRate": 93.3,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "西藏",
            "windMonthRate": null,
            "windCumulativeRate": 67.1,
            "solarMonthRate": null,
            "solarCumulativeRate": 63.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "新疆",
            "windMonthRate": null,
            "windCumulativeRate": 88,
            "solarMonthRate": null,
            "solarCumulativeRate": 83.2,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "云南",
            "windMonthRate": null,
            "windCumulativeRate": 91.5,
            "solarMonthRate": null,
            "solarCumulativeRate": 84.8,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-03",
            "region": "浙江",
            "windMonthRate": null,
            "windCumulativeRate": 98.9,
            "solarMonthRate": null,
            "solarCumulativeRate": 98.4,
            "scope": "全国/原区域口径"
        },
        {
            "month": "2026-06",
            "region": "安徽",
            "windMonthRate": 99.512112,
            "windCumulativeRate": 98.493269,
            "solarMonthRate": 98.382201,
            "solarCumulativeRate": 95.439304,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "北京",
            "windMonthRate": 99.019407,
            "windCumulativeRate": 92.430162,
            "solarMonthRate": 99.916028,
            "solarCumulativeRate": 99.582656,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "重庆",
            "windMonthRate": 99.520845,
            "windCumulativeRate": 99.910164,
            "solarMonthRate": 99.770957,
            "solarCumulativeRate": 99.94753,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "福建",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "甘肃",
            "windMonthRate": 85.651066,
            "windCumulativeRate": 89.905406,
            "solarMonthRate": 84.810106,
            "solarCumulativeRate": 82.913711,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "河北",
            "windMonthRate": 98.857053,
            "windCumulativeRate": 94.814146,
            "solarMonthRate": 94.505551,
            "solarCumulativeRate": 92.738292,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "河南",
            "windMonthRate": 99.95597,
            "windCumulativeRate": 91.877898,
            "solarMonthRate": 99.986392,
            "solarCumulativeRate": 97.295659,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "黑龙江",
            "windMonthRate": 96.214293,
            "windCumulativeRate": 92.876267,
            "solarMonthRate": 98.615124,
            "solarCumulativeRate": 95.296103,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "湖北",
            "windMonthRate": 99.528994,
            "windCumulativeRate": 98.61027,
            "solarMonthRate": 96.255889,
            "solarCumulativeRate": 94.734411,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "湖南",
            "windMonthRate": 80.399447,
            "windCumulativeRate": 78.757166,
            "solarMonthRate": 95.43864,
            "solarCumulativeRate": 88.49406,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "吉林",
            "windMonthRate": 95.403306,
            "windCumulativeRate": 89.059829,
            "solarMonthRate": 97.522169,
            "solarCumulativeRate": 94.902326,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "冀北",
            "windMonthRate": 91.732283,
            "windCumulativeRate": 85.288018,
            "solarMonthRate": 96.098729,
            "solarCumulativeRate": 90.08258,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "江苏",
            "windMonthRate": 99.010933,
            "windCumulativeRate": 97.23484,
            "solarMonthRate": 99.235683,
            "solarCumulativeRate": 98.273144,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "江西",
            "windMonthRate": 99.999886,
            "windCumulativeRate": 99.466669,
            "solarMonthRate": 99.987123,
            "solarCumulativeRate": 97.797352,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "辽宁",
            "windMonthRate": 98.763387,
            "windCumulativeRate": 92.538498,
            "solarMonthRate": 99.413673,
            "solarCumulativeRate": 96.490008,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "蒙东",
            "windMonthRate": 96.48225,
            "windCumulativeRate": 92.007855,
            "solarMonthRate": 97.943071,
            "solarCumulativeRate": 91.47122,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "宁夏",
            "windMonthRate": 95.559208,
            "windCumulativeRate": 90.403657,
            "solarMonthRate": 91.822218,
            "solarCumulativeRate": 87.216409,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "青海",
            "windMonthRate": 95.604851,
            "windCumulativeRate": 92.508394,
            "solarMonthRate": 80.435223,
            "solarCumulativeRate": 74.94851,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "全国",
            "windMonthRate": 92.935265,
            "windCumulativeRate": 91.217063,
            "solarMonthRate": 93.995093,
            "solarCumulativeRate": 91.416151,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "山东",
            "windMonthRate": 97.007284,
            "windCumulativeRate": 94.446675,
            "solarMonthRate": 96.549158,
            "solarCumulativeRate": 93.951982,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "山西",
            "windMonthRate": 97.221717,
            "windCumulativeRate": 92.793201,
            "solarMonthRate": 97.286604,
            "solarCumulativeRate": 92.722427,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "陕西",
            "windMonthRate": 96.009422,
            "windCumulativeRate": 93.491475,
            "solarMonthRate": 91.398934,
            "solarCumulativeRate": 89.355852,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "上海",
            "windMonthRate": 100,
            "windCumulativeRate": 100,
            "solarMonthRate": 100,
            "solarCumulativeRate": 100,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "四川",
            "windMonthRate": 99.074353,
            "windCumulativeRate": 97.522973,
            "solarMonthRate": 97.993696,
            "solarCumulativeRate": 97.902031,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "天津",
            "windMonthRate": 99.753023,
            "windCumulativeRate": 96.739287,
            "solarMonthRate": 99.485257,
            "solarCumulativeRate": 95.712741,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "西藏",
            "windMonthRate": 71.058814,
            "windCumulativeRate": 63.015171,
            "solarMonthRate": 58.086382,
            "solarCumulativeRate": 51.217475,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "新疆",
            "windMonthRate": 83.317412,
            "windCumulativeRate": 83.798568,
            "solarMonthRate": 79.745999,
            "solarCumulativeRate": 79.300153,
            "scope": "国网区域（不含蒙西）"
        },
        {
            "month": "2026-06",
            "region": "浙江",
            "windMonthRate": 99.973127,
            "windCumulativeRate": 99.270835,
            "solarMonthRate": 99.868133,
            "solarCumulativeRate": 99.061728,
            "scope": "国网区域（不含蒙西）"
        }
    ],
    "nationalOperations": [
        {
            "month": "2024-08",
            "solarGenerationMonth": 386.1,
            "solarGenerationCumulative": 2695.1,
            "windGenerationMonth": 502.4,
            "windGenerationCumulative": 5973.5,
            "windCapacity": 47403,
            "windUtilizationHours": 1408,
            "solarCapacity": 75235
        },
        {
            "month": "2024-09",
            "solarGenerationMonth": 323.4,
            "solarGenerationCumulative": 3073.1,
            "windGenerationMonth": 694.3,
            "windGenerationCumulative": 6733.2,
            "windCapacity": 47955,
            "windUtilizationHours": 1567,
            "solarCapacity": 77292
        },
        {
            "month": "2024-10",
            "solarGenerationMonth": 323,
            "solarGenerationCumulative": 3472.2,
            "windGenerationMonth": 799.9,
            "windGenerationCumulative": 7580.9,
            "windCapacity": 48617,
            "windUtilizationHours": 1750,
            "solarCapacity": 79311
        },
        {
            "month": "2024-11",
            "solarGenerationMonth": 298.3,
            "solarGenerationCumulative": 3856.4,
            "windGenerationMonth": 823.6,
            "windGenerationCumulative": 8437.7,
            "windCapacity": 49218,
            "windUtilizationHours": 1931,
            "solarCapacity": 81833
        },
        {
            "month": "2024-12",
            "solarGenerationMonth": 315.4,
            "solarGenerationCumulative": 4190.8,
            "windGenerationMonth": 920.9,
            "windGenerationCumulative": 9360.5,
            "windCapacity": 52068,
            "windUtilizationHours": 2127,
            "solarCapacity": 88666
        },
        {
            "month": "2025-01"
        },
        {
            "month": "2025-02",
            "solarGenerationCumulative": 724.1,
            "windGenerationCumulative": 1776.1,
            "windCapacity": 52982,
            "windUtilizationHours": 363,
            "solarCapacity": 92622
        },
        {
            "month": "2025-03",
            "solarGenerationMonth": 417.7,
            "solarGenerationCumulative": 1137.7,
            "windGenerationMonth": 1053.9,
            "windGenerationCumulative": 2825.7,
            "windCapacity": 53537,
            "windUtilizationHours": 578,
            "solarCapacity": 94632
        },
        {
            "month": "2025-04",
            "solarGenerationMonth": 447.5,
            "solarGenerationCumulative": 1595.2,
            "windGenerationMonth": 974.5,
            "windGenerationCumulative": 3814.3,
            "windCapacity": 54119,
            "windUtilizationHours": 776,
            "solarCapacity": 99205
        },
        {
            "month": "2025-05",
            "solarGenerationMonth": 470.8,
            "solarGenerationCumulative": 2105.1,
            "windGenerationMonth": 916.7,
            "windGenerationCumulative": 4741.8,
            "windCapacity": 56749,
            "windUtilizationHours": 952,
            "solarCapacity": 108445
        },
        {
            "month": "2025-06",
            "solarGenerationMonth": 500.6,
            "solarGenerationCumulative": 2666.9,
            "windGenerationMonth": 738.1,
            "windGenerationCumulative": 5533.1,
            "windCapacity": 57260,
            "windUtilizationHours": 1087,
            "solarCapacity": 110003
        },
        {
            "month": "2025-07",
            "solarGenerationMonth": 559.3,
            "solarGenerationCumulative": 3268.5,
            "windGenerationMonth": 744.3,
            "windGenerationCumulative": 6291,
            "windCapacity": 57487,
            "windUtilizationHours": 1229,
            "solarCapacity": 110960
        },
        {
            "month": "2025-08",
            "solarGenerationMonth": 538.2,
            "solarGenerationCumulative": 3866.9,
            "windGenerationMonth": 645,
            "windGenerationCumulative": 6965.9,
            "windCapacity": 57901,
            "windUtilizationHours": 1348,
            "solarCapacity": 111723
        },
        {
            "month": "2025-09",
            "solarGenerationMonth": 464.8,
            "solarGenerationCumulative": 4362.8,
            "windGenerationMonth": 671.9,
            "windGenerationCumulative": 7673,
            "windCapacity": 58159,
            "windUtilizationHours": 1474.703992,
            "solarCapacity": 112651
        },
        {
            "month": "2025-10",
            "solarGenerationMonth": 393.7,
            "solarGenerationCumulative": 4798.2,
            "windGenerationMonth": 732.7,
            "windGenerationCumulative": 8416.7,
            "windCapacity": 59039,
            "windUtilizationHours": 1608.996964,
            "solarCapacity": 114018
        },
        {
            "month": "2025-11",
            "solarGenerationMonth": 412.2,
            "solarGenerationCumulative": 5290.9,
            "windGenerationMonth": 1045.5,
            "windGenerationCumulative": 9499,
            "windCapacity": 60264,
            "windUtilizationHours": 1801.293015,
            "solarCapacity": 116120
        },
        {
            "month": "2025-12",
            "solarGenerationMonth": 421.6,
            "solarGenerationCumulative": 5725.7,
            "windGenerationMonth": 1041.4,
            "windGenerationCumulative": 10530.8,
            "windCapacity": 64001,
            "windUtilizationHours": 1979.424472,
            "solarCapacity": 120173
        },
        {
            "month": "2026-01"
        },
        {
            "month": "2026-02",
            "solarGenerationCumulative": 920.4,
            "windGenerationCumulative": 1946.4,
            "windCapacity": 65066,
            "windUtilizationHours": 325.3092884,
            "solarCapacity": 123382
        },
        {
            "month": "2026-03",
            "solarGenerationMonth": 546.5,
            "solarGenerationCumulative": 1475.2,
            "windGenerationMonth": 911.8,
            "windGenerationCumulative": 2857.3,
            "windCapacity": 65523,
            "windUtilizationHours": 477,
            "solarCapacity": 124272
        },
        {
            "month": "2026-04",
            "solarGenerationMonth": 570.6,
            "solarGenerationCumulative": 2044.5,
            "windGenerationMonth": 974.1,
            "windGenerationCumulative": 3833.5,
            "windCapacity": 66062,
            "windUtilizationHours": 639.9730575,
            "solarCapacity": 125225
        },
        {
            "month": "2026-05",
            "solarGenerationMonth": 624.2,
            "solarGenerationCumulative": 2680.2,
            "windGenerationMonth": 968.6,
            "windGenerationCumulative": 4819.7,
            "windCapacity": 66427,
            "windUtilizationHours": 802.1089154,
            "solarCapacity": 126172
        },
        {
            "month": "2026-06",
            "solarGenerationMonth": 679,
            "solarGenerationCumulative": 3394,
            "windGenerationMonth": 733,
            "windGenerationCumulative": 5591,
            "windCapacity": 67875,
            "windUtilizationHours": 916.8538213,
            "solarCapacity": 127411
        }
    ],
    "utilizationHoursComparison": [
        {
            "year": 2024,
            "wind": [
                null,
                373,
                596,
                789,
                976,
                1134,
                1293,
                1408,
                1567,
                1750,
                1931,
                2127
            ],
            "solar": [
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null
            ]
        },
        {
            "year": 2025,
            "wind": [
                null,
                363,
                578,
                776,
                952,
                1087,
                1229,
                1348,
                1474.703992,
                1608.996964,
                1801.293015,
                1979.424472
            ],
            "solar": [
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null
            ]
        },
        {
            "year": 2026,
            "wind": [
                null,
                325.3092884,
                477,
                639.9730575,
                802.1089154,
                916.8538213,
                null,
                null,
                null,
                null,
                null,
                null
            ],
            "solar": [
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null
            ]
        }
    ]
};
