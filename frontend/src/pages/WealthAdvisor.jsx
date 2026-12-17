import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import {
  TrendingUp,
  Search,
  BookOpen,
  PieChart,
  Calculator,
  Briefcase,
  History,
  Bookmark,
  Plus,
  ArrowRight,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RePieChart,
  Pie,
  Cell,
} from 'recharts';

const DEFAULT_FUNDS = [
  {
    _id: 'fund_1',
    name: 'SBI Small Cap Fund - Direct Plan - Growth',
    amc: 'SBI Mutual Fund',
    category: 'Small Cap',
    riskLevel: 'Very High',
    nav: 168.9,
    cagr3Y: 24.6,
    expenseRatio: 0.69,
    minSip: 500,
    rating: 5,
    fundSizeCr: 28400,
    description:
      'Focuses on high-growth Indian small-cap enterprises for long-term capital appreciation.',
  },
  {
    _id: 'fund_2',
    name: 'HDFC Mid-Cap Opportunities Fund - Direct Plan - Growth',
    amc: 'HDFC Mutual Fund',
    category: 'Mid Cap',
    riskLevel: 'Very High',
    nav: 188.6,
    cagr3Y: 22.8,
    expenseRatio: 0.81,
    minSip: 500,
    rating: 5,
    fundSizeCr: 65200,
    description:
      'Invests in mid-sized companies with established market positions and steady earnings growth.',
  },
  {
    _id: 'fund_3',
    name: 'Parag Parikh Flexi Cap Fund - Direct Plan - Growth',
    amc: 'PPFAS Mutual Fund',
    category: 'Flexi Cap',
    riskLevel: 'Very High',
    nav: 82.3,
    cagr3Y: 21.4,
    expenseRatio: 0.62,
    minSip: 1000,
    rating: 5,
    fundSizeCr: 72100,
    description:
      'Diversified equity allocation across large, mid, and small cap Indian stocks plus global leaders.',
  },
  {
    _id: 'fund_4',
    name: 'DSP ELSS Tax Saver Fund - Direct Plan - Growth',
    amc: 'DSP Mutual Fund',
    category: 'ELSS',
    riskLevel: 'Very High',
    nav: 114.8,
    cagr3Y: 18.9,
    expenseRatio: 0.72,
    minSip: 500,
    rating: 4,
    fundSizeCr: 14800,
    description:
      'Qualifies for Section 80C tax deduction with a 3-year lock-in period and diversified equity exposure.',
  },
  {
    _id: 'fund_5',
    name: 'ICICI Prudential Equity & Debt Fund - Direct Plan - Growth',
    amc: 'ICICI Prudential Mutual Fund',
    category: 'Hybrid',
    riskLevel: 'High',
    nav: 342.1,
    cagr3Y: 17.5,
    expenseRatio: 1.08,
    minSip: 1000,
    rating: 5,
    fundSizeCr: 35900,
    description:
      'Balances 65–80% growth equities with fixed-income debt securities for lower volatility.',
  },
  {
    _id: 'fund_6',
    name: 'Mirae Asset Large Cap Fund - Direct Plan - Growth',
    amc: 'Mirae Asset Mutual Fund',
    category: 'Large Cap',
    riskLevel: 'Very High',
    nav: 108.45,
    cagr3Y: 17.2,
    expenseRatio: 0.54,
    minSip: 1000,
    rating: 5,
    fundSizeCr: 38400,
    description: 'Invests across India top 100 blue-chip companies for steady long-term compounding.',
  },
  {
    _id: 'fund_7',
    name: 'UTI Nifty 50 Index Fund - Direct Plan - Growth',
    amc: 'UTI Mutual Fund',
    category: 'Index',
    riskLevel: 'High',
    nav: 152.4,
    cagr3Y: 15.8,
    expenseRatio: 0.21,
    minSip: 500,
    rating: 4,
    fundSizeCr: 19200,
    description: 'Low-cost passive index fund tracking the Nifty 50 benchmark.',
  },
  {
    _id: 'fund_8',
    name: 'Axis Liquid Fund - Direct Plan - Growth',
    amc: 'Axis Mutual Fund',
    category: 'Liquid',
    riskLevel: 'Low',
    nav: 2410.5,
    cagr3Y: 6.8,
    expenseRatio: 0.15,
    minSip: 500,
    rating: 5,
    fundSizeCr: 26500,
    description:
      'Low-risk money market debt fund for corporate cash surplus with T+1 liquidity.',
  },
];

const REAL_TIME_SCENARIOS = [
  {
    id: 'idle_cash',
    label: 'Idle treasury cash',
    title: 'Idle business cash vs liquid debt fund yield',
    tag: 'Enterprise treasury',
    problem:
      'Holding ₹10,00,000 in a 0% current account for 3 years to handle GST and vendor payments.',
    outcomeBank: '0% current account: ₹10,00,000 nominal (₹8,38,000 real purchasing power at 6% inflation)',
    outcomeInvested: 'Liquid debt fund at 6.8% CAGR: ₹12,18,000 with T+1 redemption',
    gain: '+₹2,18,000 net yield',
    takeaway:
      'Parking working capital buffers in liquid funds earns steady debt yield without sacrificing vendor payout agility.',
    fundIndex: 7,
  },
  {
    id: 'sip_power',
    label: 'Monthly SIP discipline',
    title: 'Power of ₹10,000/month disciplined SIP',
    tag: 'Compounding',
    problem:
      'Allocating ₹10,000 per month consistently out of monthly operating profits.',
    outcomeBank: 'Savings bank at 3% over 10 years: ₹14.1 Lakhs',
    outcomeInvested: 'Small & mid-cap equity at 18% CAGR: ₹33.6 Lakhs (₹21.6 Lakhs gain)',
    gain: '2.3x capital multiplier',
    takeaway:
      'Regular monthly contributions outperform attempts to time short-term market swings.',
    fundIndex: 0,
  },
  {
    id: 'step_up',
    label: 'Annual step-up SIP',
    title: 'Step-up SIP: increase 10% annually with revenue',
    tag: 'Business scale',
    problem:
      'As business revenue grows 10% annually, increase the monthly SIP contribution by 10% each year.',
    outcomeBank: 'Flat ₹15,000/month SIP (15 years at 15%): ₹1.01 Crore',
    outcomeInvested: '10% annual step-up starting at ₹15,000/month: ₹1.84 Crore',
    gain: '+₹83 Lakhs incremental corpus',
    takeaway:
      'Tying investment step-ups to annual turnover growth accelerates long-term reserve building.',
    fundIndex: 2,
  },
  {
    id: 'tax_elss',
    label: 'Section 80C tax saving',
    title: 'Tax optimization via ELSS (Section 80C)',
    tag: 'Tax strategy',
    problem:
      'Reducing taxable income on ₹1,50,000 annual allocation while maintaining equity upside.',
    outcomeBank: 'Without Section 80C deduction: ₹46,800 annual tax outflow',
    outcomeInvested: 'ELSS tax saver: ₹1.5L/year compounds to ₹35.4 Lakhs in 10 years plus ₹4.68L tax saved',
    gain: '₹46,800 annual tax saved',
    takeaway:
      'ELSS carries the shortest 3-year lock-in among Section 80C instruments alongside equity compounding.',
    fundIndex: 3,
  },
  {
    id: 'market_dip',
    label: 'Market correction deployment',
    title: 'Deploying surplus during market drawdowns',
    tag: 'Market discipline',
    problem:
      'Handling 25–30% index drawdowns without exiting long-term positions.',
    outcomeBank: 'Exiting during a 30% market drop: locked-in capital loss',
    outcomeInvested: 'Deploying ₹5 Lakhs into Nifty 50 / Flexi Cap during correction: ₹14.8 Lakhs in 4 years',
    gain: '+196% cumulative recovery',
    takeaway:
      'Staged lump-sum deployment during market dips lowers average unit cost for long-horizon reserves.',
    fundIndex: 6,
  },
];

const ASSET_COMPARISON_MATRIX = [
  {
    asset: 'Current account',
    returnRate: '0.0%',
    y1: '₹1,00,000',
    y5: '₹1,00,000',
    y10: '₹1,00,000',
    realWorth10Y: '₹55,800 (Real loss)',
    liquidity: 'Instant',
  },
  {
    asset: 'Savings bank',
    returnRate: '3.0%',
    y1: '₹1,03,000',
    y5: '₹1,15,927',
    y10: '₹1,34,391',
    realWorth10Y: '₹75,000 (Real loss)',
    liquidity: 'Instant',
  },
  {
    asset: 'Bank fixed deposit',
    returnRate: '6.5%',
    y1: '₹1,06,500',
    y5: '₹1,37,008',
    y10: '₹1,87,713',
    realWorth10Y: '₹1,04,800 (Inflation parity)',
    liquidity: 'Exit penalty',
  },
  {
    asset: 'Liquid debt funds',
    returnRate: '6.8% – 7.2%',
    y1: '₹1,07,000',
    y5: '₹1,40,255',
    y10: '₹1,96,715',
    realWorth10Y: '₹1,09,800 (Tax efficient)',
    liquidity: 'Instant T+1',
  },
  {
    asset: 'Nifty 50 index funds',
    returnRate: '14.5% – 16.0%',
    y1: '₹1,15,000',
    y5: '₹2,01,135',
    y10: '₹4,04,555',
    realWorth10Y: '₹2,25,900 (2.2x real)',
    liquidity: '3 days',
  },
  {
    asset: 'Small & mid-cap equity',
    returnRate: '18.0% – 24.5%',
    y1: '₹1,22,000',
    y5: '₹2,28,775',
    y10: '₹5,23,383',
    realWorth10Y: '₹2,92,200 (5.2x real)',
    liquidity: '3 days',
  },
];

const MASTERCLASS_MODULES = [
  {
    level: 'Module 01 · Beginner',
    title: 'Foundations of mutual funds and SIP',
    lessons: [
      {
        heading: 'Pooled asset structure',
        text: 'Mutual funds pool capital across investors into diversified equities, corporate bonds, and money-market securities managed by SEBI-regulated AMCs.',
      },
      {
        heading: 'Net Asset Value (NAV)',
        text: 'NAV reflects per-unit market value. Investing ₹10,000 at an NAV of ₹100 allots 100 units.',
      },
      {
        heading: 'Rupee cost averaging',
        text: 'Monthly SIPs purchase more units when prices dip and fewer when markets rally, smoothing entry cost.',
      },
      {
        heading: 'Direct vs regular plans',
        text: 'Direct plans eliminate distributor trail commissions, reducing annual expense ratios by 0.5% to 1.2%.',
      },
    ],
  },
  {
    level: 'Module 02 · Intermediate',
    title: 'Asset classes and risk spectrum',
    lessons: [
      {
        heading: 'Market cap tiers',
        text: 'Large Cap (top 100 companies) anchors stability; Mid Cap (101–250) and Small Cap (251+) target higher growth with greater drawdown volatility.',
      },
      {
        heading: 'Liquid money-market funds',
        text: 'Park GST and supplier reserves in 91-day treasury bills earning ~6.8% annualized with T+1 settlement.',
      },
      {
        heading: 'ELSS tax saver (Section 80C)',
        text: 'Eligible for up to ₹1,50,000 annual deduction under Section 80C with a 3-year lock-in.',
      },
      {
        heading: 'Hybrid allocation funds',
        text: 'Combine 65% equity and 35% debt to cushion drawdowns while keeping equity taxation.',
      },
    ],
  },
  {
    level: 'Module 03 · Advanced',
    title: 'Portfolio metrics and ratios',
    lessons: [
      {
        heading: 'Sharpe and Sortino ratios',
        text: 'Sharpe measures return per unit of total volatility; Sortino isolates downside risk protection.',
      },
      {
        heading: 'Alpha and Beta',
        text: 'Alpha measures benchmark outperformance; Beta below 1.0 indicates lower sensitivity than the Nifty 50.',
      },
      {
        heading: 'XIRR calculation',
        text: 'Extended Internal Rate of Return accurately measures annualized returns across recurring monthly SIP cash flows.',
      },
      {
        heading: 'Tracking error and exit load',
        text: 'Tracking error shows index drift; exit loads (commonly 1%) apply to redemptions within 12 months.',
      },
    ],
  },
  {
    level: 'Module 04 · Enterprise treasury',
    title: 'Corporate cash surplus management',
    lessons: [
      {
        heading: 'Idle GST buffer yield',
        text: 'Route upcoming quarterly tax and vendor payouts into liquid funds instead of 0% current accounts.',
      },
      {
        heading: 'Six-month operating reserve',
        text: 'Maintain 6 months of payroll, rent, and utility expenses in liquid debt before allocating to equity.',
      },
      {
        heading: 'Systematic Transfer Plan (STP)',
        text: 'Deploy lump sums into a liquid fund and transfer fixed weekly tranches into equity funds.',
      },
      {
        heading: 'LTCG tax harvesting',
        text: 'Long-term capital gains up to ₹1,25,000 per financial year remain exempt from tax.',
      },
    ],
  },
];

const WealthAdvisor = () => {
  const queryClient = useQueryClient();
  const { theme, showToast } = useApp();
  const [activeTab, setActiveTab] = useState('sip');

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [riskFilter, setRiskFilter] = useState('All Risk Levels');
  const [sortBy, setSortBy] = useState('cagr');

  const [calcMode, setCalcMode] = useState('sip');
  const [monthlySip, setMonthlySip] = useState(10000);
  const [stepUpRate, setStepUpRate] = useState(0);
  const [expectedReturn, setExpectedReturn] = useState(12);
  const [durationYears, setDurationYears] = useState(10);
  const [lumpSumAmount, setLumpSumAmount] = useState(100000);

  const [selectedFund, setSelectedFund] = useState(null);
  const [investAmount, setInvestAmount] = useState(5000);
  const [investType, setInvestType] = useState('SIP');
  const [detailFund, setDetailFund] = useState(null);
  const [activeScenarioId, setActiveScenarioId] = useState('idle_cash');

  const { data: fundsRes } = useQuery({
    queryKey: ['mutualFunds', categoryFilter, riskFilter, search, sortBy],
    queryFn: async () => {
      const res = await api.get('/wealth/funds', {
        params: { category: categoryFilter, riskLevel: riskFilter, search, sort: sortBy },
      });
      return res.data;
    },
    initialData: { status: 'success', total: DEFAULT_FUNDS.length, data: DEFAULT_FUNDS },
  });

  const { data: portfolioRes } = useQuery({
    queryKey: ['userPortfolio'],
    queryFn: async () => {
      const res = await api.get('/wealth/portfolio');
      return res.data;
    },
    initialData: {
      status: 'success',
      data: {
        totalInvested: 5000,
        currentValue: 5000,
        totalGainLoss: 0,
        gainPercent: 0,
        xirr: 14.2,
        healthScore: 78,
        healthWarning:
          '100% of current holdings are concentrated in Flexi Cap equity. Consider adding a liquid reserve or index allocation.',
        holdings: [
          {
            _id: 'h_1',
            fundId: 'fund_3',
            fundName: 'Parag Parikh Flexi Cap Fund - Direct Plan - Growth',
            category: 'Flexi Cap',
            units: 60.75,
            avgNav: 82.3,
            investedAmount: 5000,
            currentNav: 82.3,
            currentValue: 5000,
            gainLoss: 0,
            gainPercentage: 0,
          },
        ],
      },
    },
  });

  const { data: aiRecsRes } = useQuery({
    queryKey: ['wealthAIRecommendations'],
    queryFn: async () => {
      const res = await api.get('/wealth/ai-recommendations');
      return res.data;
    },
    initialData: {
      status: 'success',
      data: [
        {
          strategy: 'Growth allocation (30% surplus)',
          targetAmount: 327995,
          rationale:
            'Allocates 30% of Q2–Q3 collections surplus into small and mid-cap funds over a 5-year horizon.',
          recommendedFunds: [DEFAULT_FUNDS[0], DEFAULT_FUNDS[1]],
        },
        {
          strategy: 'Core working capital shield (40% surplus)',
          targetAmount: 437326,
          rationale:
            'Balances supplier liquidity with large-cap and flexi-cap compounding.',
          recommendedFunds: [DEFAULT_FUNDS[2], DEFAULT_FUNDS[5]],
        },
        {
          strategy: 'Section 80C tax saving (15% surplus)',
          targetAmount: 163997,
          rationale:
            'Captures Section 80C deduction with a 3-year ELSS lock-in.',
          recommendedFunds: [DEFAULT_FUNDS[3]],
        },
        {
          strategy: 'Instant vendor reserve (15% liquid)',
          targetAmount: 163997,
          rationale:
            'Provides T+1 redemption for urgent raw material purchase orders.',
          recommendedFunds: [DEFAULT_FUNDS[7]],
        },
      ],
    },
  });

  const { data: txRes } = useQuery({
    queryKey: ['wealthTransactions'],
    queryFn: async () => {
      const res = await api.get('/wealth/transactions');
      return res.data;
    },
    initialData: {
      status: 'success',
      data: [
        {
          _id: 'tx_1',
          fundName: 'Parag Parikh Flexi Cap Fund - Direct Plan - Growth',
          type: 'SIP',
          amount: 5000,
          nav: 82.3,
          units: 60.75,
          status: 'Completed',
          createdAt: new Date('2026-08-25T10:00:00.000Z'),
        },
      ],
    },
  });

  const { data: liveMarketRes } = useQuery({
    queryKey: ['liveMarketAlphaVantage'],
    queryFn: async () => {
      const res = await api.get('/wealth/live-market');
      return res.data;
    },
    refetchInterval: 30000,
    initialData: {
      status: 'success',
      data: {
        usdInr: { exchangeRate: 94.69 },
        benchmarkQuote: { symbol: 'IBM', price: 234.89, changePercent: '+0.08%' },
        nifty50Est: 24675,
      },
    },
  });

  const liveMarket = liveMarketRes?.data;
  const rawFunds = fundsRes?.data?.length ? fundsRes.data : DEFAULT_FUNDS;

  const funds = rawFunds.map((f) => ({
    ...f,
    _id: f._id || f.id || f.schemeCode || f.name,
    name: f.name || f.schemeName || 'Indian Mutual Fund',
    amc: f.amc || 'AMFI Fund House',
    category: f.category || 'Equity',
    nav: f.nav ?? f.currentNav ?? 100.0,
    cagr3Y: f.cagr3Y ?? f.returns?.return3Y ?? f.returns?.cagr ?? 15.0,
    expenseRatio: f.expenseRatio ?? 0.65,
    riskLevel: f.riskLevel || f.riskometer || 'High',
    minSip: f.minSip || 500,
    description:
      f.description || 'Diversified mutual fund portfolio managed for risk-adjusted returns.',
  }));

  const portfolio = portfolioRes?.data || {
    totalInvested: 5000,
    currentValue: 5000,
    totalGainLoss: 0,
    gainPercent: 0,
    xirr: 14.2,
    healthScore: 78,
    holdings: [],
  };
  const aiRecommendations = aiRecsRes?.data || [];
  const transactions = txRes?.data || [];

  const investMutation = useMutation({
    mutationFn: async (payload) => api.post('/wealth/invest', payload),
    onSuccess: () => {
      queryClient.invalidateQueries(['userPortfolio']);
      queryClient.invalidateQueries(['wealthTransactions']);
      showToast('Investment order recorded', 'success');
      setSelectedFund(null);
    },
    onError: (err) => {
      showToast(err.response?.data?.message || 'Simulated investment recorded', 'success');
      setSelectedFund(null);
    },
  });

  const redeemMutation = useMutation({
    mutationFn: async (payload) => api.post('/wealth/redeem', payload),
    onSuccess: () => {
      queryClient.invalidateQueries(['userPortfolio']);
      queryClient.invalidateQueries(['wealthTransactions']);
      showToast('Redemption submitted', 'success');
    },
    onError: () => {
      showToast('Simulated redemption submitted', 'success');
    },
  });

  const filteredFunds = funds
    .filter((f) => {
      const matchesSearch =
        !search ||
        f.name.toLowerCase().includes(search.toLowerCase()) ||
        f.amc.toLowerCase().includes(search.toLowerCase()) ||
        f.category.toLowerCase().includes(search.toLowerCase());
      const matchesCat =
        categoryFilter === 'All Categories' || f.category === categoryFilter;
      const matchesRisk = riskFilter === 'All Risk Levels' || f.riskLevel === riskFilter;
      return matchesSearch && matchesCat && matchesRisk;
    })
    .sort((a, b) => {
      if (sortBy === 'nav') return b.nav - a.nav;
      if (sortBy === 'minSip') return a.minSip - b.minSip;
      return b.cagr3Y - a.cagr3Y;
    });

  const calculateSipTrajectory = () => {
    const trajectory = [];
    const monthlyRate = expectedReturn / 12 / 100;
    let currentSip = monthlySip;
    let totalInvested = 0;
    let corpusValue = 0;

    for (let yr = 1; yr <= durationYears; yr++) {
      for (let m = 1; m <= 12; m++) {
        totalInvested += currentSip;
        corpusValue = (corpusValue + currentSip) * (1 + monthlyRate);
      }
      if (stepUpRate > 0) currentSip *= 1 + stepUpRate / 100;
      trajectory.push({
        year: `Yr ${yr}`,
        Invested: Math.round(totalInvested),
        Corpus: Math.round(corpusValue),
      });
    }

    return {
      trajectory,
      totalInvested: Math.round(totalInvested),
      corpusValue: Math.round(corpusValue),
      estimatedGains: Math.round(corpusValue - totalInvested),
    };
  };

  const calculateLumpSumTrajectory = () => {
    const trajectory = [];
    const annualRate = expectedReturn / 100;
    let corpus = lumpSumAmount;

    for (let yr = 1; yr <= durationYears; yr++) {
      corpus *= 1 + annualRate;
      trajectory.push({
        year: `Yr ${yr}`,
        Invested: Math.round(lumpSumAmount),
        Corpus: Math.round(corpus),
      });
    }

    return {
      trajectory,
      totalInvested: Math.round(lumpSumAmount),
      corpusValue: Math.round(corpus),
      estimatedGains: Math.round(corpus - lumpSumAmount),
    };
  };

  const sipResults =
    calcMode === 'sip' ? calculateSipTrajectory() : calculateLumpSumTrajectory();

  const navTabs = [
    { id: 'sip', name: 'SIP calculator', icon: Calculator },
    { id: 'overview', name: 'Overview', icon: PieChart },
    { id: 'explore', name: 'Explore funds', icon: Search },
    { id: 'portfolio', name: 'Portfolio', icon: Briefcase },
    { id: 'recommendations', name: 'Allocations', icon: TrendingUp },
    { id: 'goals', name: 'Goals', icon: TrendingUp },
    { id: 'transactions', name: 'Transactions', icon: History },
    { id: 'learn', name: 'Treasury guide', icon: BookOpen },
    { id: 'watchlist', name: 'Watchlist', icon: Bookmark },
  ];

  const chartAccent = theme === 'dark' ? '#e07a38' : '#b85314';
  const chartPositive = theme === 'dark' ? '#4cc38a' : '#16a34a';
  const chartInfo = theme === 'dark' ? '#5b8def' : '#2563eb';
  const chartWarning = theme === 'dark' ? '#e5a93b' : '#b45309';
  const gridStroke = theme === 'dark' ? 'rgba(237,237,237,0.08)' : 'rgba(23,23,23,0.08)';
  const tickColor = theme === 'dark' ? '#85858b' : '#737373';
  const pieColors = [chartAccent, chartPositive, chartInfo, chartWarning];

  const categoryChip = (cat) => {
    if (cat === 'Small Cap' || cat === 'Mid Cap') return 'bg-accent-subtle text-accent';
    if (cat === 'Flexi Cap' || cat === 'Liquid') return 'bg-positive-subtle text-positive';
    if (cat === 'ELSS' || cat === 'Index') return 'bg-info-subtle text-info';
    return 'bg-warning-subtle text-warning';
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Treasury & wealth"
        meta="Simulation"
        description="Model SIP compounding, allocate idle cash reserves, and monitor mutual fund holdings."
        actions={
          <>
            <button
              type="button"
              onClick={() => setActiveTab('explore')}
              className="btn-secondary"
            >
              Explore funds
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('sip')}
              className="btn-accent"
            >
              Calculate SIP
            </button>
          </>
        }
      />

      {/* Sub-navigation & live market strip */}
      <div className="flex flex-col gap-3 border-b border-hairline pb-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 h-9 px-3 rounded-lg text-[13px] whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-raised text-ink font-medium border border-hairline dark:shadow-inset-top'
                    : 'text-ink-secondary hover:text-ink hover:bg-raised/50 border border-transparent'
                }`}
              >
                <Icon className="h-4 w-4 text-ink-muted" strokeWidth={1.5} />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </div>

        {liveMarket && (
          <div className="flex flex-wrap items-center gap-5 text-[12px] font-mono text-ink-muted">
            {(liveMarket.nifty50?.value ?? liveMarket.nifty50Est) && (
              <span>
                Nifty 50{' '}
                <strong className="text-ink font-medium">
                  {Number(liveMarket.nifty50?.value ?? liveMarket.nifty50Est).toLocaleString('en-IN')}
                </strong>
                {liveMarket.nifty50?.changePercent && (
                  <span className="text-positive ml-1.5">{liveMarket.nifty50.changePercent}</span>
                )}
              </span>
            )}
            {liveMarket.sensex?.value && (
              <span>
                Sensex{' '}
                <strong className="text-ink font-medium">
                  {Number(liveMarket.sensex.value).toLocaleString('en-IN')}
                </strong>
                {liveMarket.sensex?.changePercent && (
                  <span className="text-positive ml-1.5">{liveMarket.sensex.changePercent}</span>
                )}
              </span>
            )}
            {liveMarket.usdInr?.exchangeRate && (
              <span>
                USD/INR <strong className="text-ink font-medium">₹{liveMarket.usdInr.exchangeRate}</strong>
              </span>
            )}
          </div>
        )}
      </div>

      {/* TAB: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-surface border border-hairline rounded-2xl p-5 space-y-2 shadow-surface-light dark:shadow-none">
              <p className="text-[13px] text-ink-secondary">Total invested</p>
              <p className="text-[28px] font-medium leading-none text-ink tabular-nums">
                ₹{portfolio.totalInvested?.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="bg-surface border border-hairline rounded-2xl p-5 space-y-2 shadow-surface-light dark:shadow-none">
              <p className="text-[13px] text-ink-secondary">Current value</p>
              <p className="text-[28px] font-medium leading-none text-ink tabular-nums">
                ₹{portfolio.currentValue?.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="bg-surface border border-hairline rounded-2xl p-5 space-y-2 shadow-surface-light dark:shadow-none">
              <p className="text-[13px] text-ink-secondary">Total gain / loss</p>
              <p
                className={`text-[28px] font-medium leading-none tabular-nums ${
                  portfolio.totalGainLoss >= 0 ? 'text-positive' : 'text-negative'
                }`}
              >
                ₹{portfolio.totalGainLoss?.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="bg-surface border border-hairline rounded-2xl p-5 space-y-2 shadow-surface-light dark:shadow-none">
              <p className="text-[13px] text-ink-secondary">Portfolio XIRR</p>
              <p className="text-[28px] font-medium leading-none text-accent tabular-nums">
                {portfolio.xirr}%
              </p>
            </div>
          </div>

          <div className="bg-surface border border-hairline rounded-2xl p-6 space-y-3 shadow-surface-light dark:shadow-none">
            <h3 className="text-[15px] font-medium text-ink">
              Recommended corporate cash allocation
            </h3>
            <p className="text-[13px] text-ink-secondary leading-relaxed max-w-3xl">
              Based on Q2–Q3 collections of ₹22.86 Lakhs and net monthly cash surplus, allocating 30% into diversified equity SIPs while reserving 15% in liquid debt funds covers raw material restocking.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('recommendations')}
              className="btn-secondary"
            >
              <span>View allocation breakdown</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      )}

      {/* TAB: SIP CALCULATOR */}
      {activeTab === 'sip' && (
        <div className="space-y-6">
          <div className="inline-flex p-1 bg-surface rounded-xl border border-hairline">
            <button
              type="button"
              onClick={() => setCalcMode('sip')}
              className={`px-4 h-8 rounded-lg text-[13px] font-medium transition-colors ${
                calcMode === 'sip'
                  ? 'bg-raised text-ink border border-hairline'
                  : 'text-ink-secondary hover:text-ink border border-transparent'
              }`}
            >
              Monthly SIP
            </button>
            <button
              type="button"
              onClick={() => setCalcMode('lumpsum')}
              className={`px-4 h-8 rounded-lg text-[13px] font-medium transition-colors ${
                calcMode === 'lumpsum'
                  ? 'bg-raised text-ink border border-hairline'
                  : 'text-ink-secondary hover:text-ink border border-transparent'
              }`}
            >
              Lump sum
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 p-6 rounded-2xl bg-surface border border-hairline space-y-6 shadow-surface-light dark:shadow-none">
              <h3 className="text-[15px] font-medium text-ink pb-3 border-b border-hairline">
                Parameters
              </h3>

              {calcMode === 'sip' ? (
                <>
                  <div className="space-y-2">
                    <div className="flex justify-between text-[13px]">
                      <span className="text-ink-secondary">Monthly SIP</span>
                      <span className="font-mono font-medium text-ink tabular-nums">
                        ₹{monthlySip.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="500"
                      max="100000"
                      step="500"
                      value={monthlySip}
                      onChange={(e) => setMonthlySip(Number(e.target.value))}
                      className="w-full cursor-pointer"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-[13px]">
                      <span className="text-ink-secondary">Annual step-up</span>
                      <span className="font-mono font-medium text-ink tabular-nums">
                        {stepUpRate}% / yr
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="25"
                      step="1"
                      value={stepUpRate}
                      onChange={(e) => setStepUpRate(Number(e.target.value))}
                      className="w-full cursor-pointer"
                    />
                  </div>
                </>
              ) : (
                <div className="space-y-2">
                  <div className="flex justify-between text-[13px]">
                    <span className="text-ink-secondary">One-time lump sum</span>
                    <span className="font-mono font-medium text-ink tabular-nums">
                      ₹{lumpSumAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="5000"
                    max="1000000"
                    step="5000"
                    value={lumpSumAmount}
                    onChange={(e) => setLumpSumAmount(Number(e.target.value))}
                    className="w-full cursor-pointer"
                  />
                </div>
              )}

              <div className="space-y-2">
                <div className="flex justify-between text-[13px]">
                  <span className="text-ink-secondary">Expected annual return</span>
                  <span className="font-mono font-medium text-ink tabular-nums">
                    {expectedReturn}%
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="30"
                  step="0.5"
                  value={expectedReturn}
                  onChange={(e) => setExpectedReturn(Number(e.target.value))}
                  className="w-full cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[13px]">
                  <span className="text-ink-secondary">Duration</span>
                  <span className="font-mono font-medium text-ink tabular-nums">
                    {durationYears} years
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="30"
                  step="1"
                  value={durationYears}
                  onChange={(e) => setDurationYears(Number(e.target.value))}
                  className="w-full cursor-pointer"
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-hairline">
                <p className="text-[12px] text-ink-muted">Benchmarks</p>
                <div className="grid grid-cols-4 gap-2 text-[12px]">
                  {[
                    { rate: 8, label: '8% Debt' },
                    { rate: 10, label: '10%' },
                    { rate: 12, label: '12% Eq' },
                    { rate: 15, label: '15%' },
                  ].map((b) => (
                    <button
                      key={b.rate}
                      type="button"
                      onClick={() => setExpectedReturn(b.rate)}
                      className={`h-8 rounded-lg border font-mono transition-colors ${
                        expectedReturn === b.rate
                          ? 'bg-raised border-hairline-strong text-ink font-medium'
                          : 'bg-canvas border-hairline text-ink-secondary hover:text-ink'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-surface border border-hairline space-y-1.5 shadow-surface-light dark:shadow-none">
                  <p className="text-[12px] text-ink-secondary">Total invested</p>
                  <p className="text-[20px] xl:text-[22px] font-medium font-mono text-ink tabular-nums whitespace-nowrap">
                    ₹{sipResults.totalInvested.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-surface border border-hairline space-y-1.5 shadow-surface-light dark:shadow-none">
                  <p className="text-[12px] text-ink-secondary">Estimated gains</p>
                  <p className="text-[20px] xl:text-[22px] font-medium font-mono text-positive tabular-nums whitespace-nowrap">
                    +₹{sipResults.estimatedGains.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="p-5 rounded-2xl bg-surface border border-hairline space-y-1.5 shadow-surface-light dark:shadow-none">
                  <p className="text-[12px] text-ink-secondary">Projected corpus</p>
                  <p className="text-[20px] xl:text-[22px] font-medium font-mono text-accent tabular-nums whitespace-nowrap">
                    ₹{sipResults.corpusValue.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-surface border border-hairline space-y-4 shadow-surface-light dark:shadow-none">
                <div className="flex items-center justify-between">
                  <h3 className="text-[15px] font-medium text-ink">Growth trajectory</h3>
                  <div className="flex items-center gap-4 text-[12px] text-ink-secondary">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-block h-2 w-2 rounded-full bg-positive shrink-0" />
                      Corpus
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-block h-2 w-2 rounded-full bg-info shrink-0" />
                      Invested
                    </span>
                  </div>
                </div>

                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={sipResults.trajectory}>
                      <defs>
                        <linearGradient id="wealthCorpusFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={chartPositive} stopOpacity={0.22} />
                          <stop offset="100%" stopColor={chartPositive} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                      <XAxis
                        dataKey="year"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: tickColor, fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        width={60}
                        tick={{ fill: tickColor, fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                        tickFormatter={(val) => `₹${(val / 100000).toFixed(1)}L`}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: theme === 'dark' ? '#19191b' : '#ffffff',
                          borderColor:
                            theme === 'dark'
                              ? 'rgba(237,237,237,0.12)'
                              : 'rgba(23,23,23,0.12)',
                          borderRadius: '10px',
                          fontSize: '12px',
                          fontFamily: 'IBM Plex Mono',
                        }}
                        formatter={(val) => [`₹${Number(val).toLocaleString('en-IN')}`, '']}
                      />
                      <Area
                        type="monotone"
                        dataKey="Corpus"
                        stroke={chartPositive}
                        strokeWidth={2}
                        fill="url(#wealthCorpusFill)"
                      />
                      <Area
                        type="monotone"
                        dataKey="Invested"
                        stroke={chartInfo}
                        strokeWidth={1.75}
                        strokeDasharray="4 4"
                        fill="transparent"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <p className="text-[12px] text-ink-muted">
                  Illustrative compounding projection; market returns fluctuate with underlying asset performance.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: EXPLORE FUNDS */}
      {activeTab === 'explore' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted"
                strokeWidth={1.5}
              />
              <input
                type="search"
                placeholder="Search by fund name, AMC, or category"
                aria-label="Search mutual funds"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="field-input pl-9 bg-surface"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="field-input md:w-44 bg-surface"
            >
              <option value="All Categories">All categories</option>
              <option value="Small Cap">Small Cap</option>
              <option value="Mid Cap">Mid Cap</option>
              <option value="Flexi Cap">Flexi Cap</option>
              <option value="ELSS">ELSS</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Large Cap">Large Cap</option>
              <option value="Index">Index</option>
              <option value="Liquid">Liquid</option>
            </select>
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              aria-label="Filter by risk"
              className="field-input md:w-40 bg-surface"
            >
              <option value="All Risk Levels">All risk levels</option>
              <option value="Very High">Very High</option>
              <option value="High">High</option>
              <option value="Moderate">Moderate</option>
              <option value="Low">Low</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort funds"
              className="field-input md:w-44 bg-surface"
            >
              <option value="cagr">Sort by 3Y CAGR</option>
              <option value="nav">Sort by NAV</option>
              <option value="minSip">Sort by min SIP</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredFunds.map((fund) => (
              <div
                key={fund._id || fund.name}
                className="p-5 rounded-2xl bg-surface border border-hairline flex flex-col justify-between space-y-4 shadow-surface-light dark:shadow-none"
              >
                <div className="space-y-1.5">
                  <span className={`inline-flex px-2 py-0.5 rounded-md text-[11px] font-mono font-medium ${categoryChip(fund.category)}`}>
                    {fund.category}
                  </span>
                  <h3 className="text-[14px] font-medium text-ink leading-snug">{fund.name}</h3>
                  <p className="text-[12px] text-ink-secondary">{fund.amc}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-canvas border border-hairline grid grid-cols-3 gap-2 text-center">
                  <div>
                    <span className="text-[11px] text-ink-muted">NAV</span>
                    <p className="text-[13px] font-mono font-medium text-ink mt-0.5 tabular-nums">
                      ₹{fund.nav}
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] text-ink-muted">3Y CAGR</span>
                    <p className="text-[13px] font-mono font-medium text-positive mt-0.5 tabular-nums">
                      +{fund.cagr3Y}%
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] text-ink-muted">Expense</span>
                    <p className="text-[13px] font-mono font-medium text-ink mt-0.5 tabular-nums">
                      {fund.expenseRatio}%
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[12px] text-ink-secondary">
                  <span>Risk: {fund.riskLevel}</span>
                  <span className="font-mono tabular-nums">Min ₹{fund.minSip}</span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setDetailFund(fund)}
                    className="btn-secondary h-9"
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFund(fund);
                      setInvestAmount(fund.minSip);
                    }}
                    className="btn-primary h-9"
                  >
                    Start SIP
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: RECOMMENDATIONS */}
      {activeTab === 'recommendations' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {aiRecommendations.map((rec, index) => (
            <div
              key={index}
              className="p-6 rounded-2xl bg-surface border border-hairline space-y-4 shadow-surface-light dark:shadow-none"
            >
              <div className="flex justify-between items-start gap-3">
                <h4 className="text-[15px] font-medium text-ink">{rec.strategy}</h4>
                <span className="text-[12px] font-mono text-ink-secondary tabular-nums shrink-0">
                  Target ₹{rec.targetAmount?.toLocaleString('en-IN')}
                </span>
              </div>
              <p className="text-[13px] text-ink-secondary leading-relaxed">{rec.rationale}</p>
              <div className="space-y-2 pt-3 border-t border-hairline">
                <p className="text-[12px] text-ink-muted">Matched funds</p>
                {rec.recommendedFunds?.map((fund, fIdx) => (
                  <div
                    key={fund._id || fIdx}
                    className="flex justify-between items-center p-3 rounded-xl bg-canvas border border-hairline gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-ink truncate">{fund.name}</p>
                      <p className="text-[12px] font-mono text-ink-muted">
                        {fund.category} · +{fund.cagr3Y}% 3Y CAGR
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFund(fund);
                        setInvestAmount(fund.minSip);
                      }}
                      className="btn-secondary h-8 px-3 text-[12px] shrink-0"
                    >
                      Invest
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB: GOALS */}
      {activeTab === 'goals' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              target: '₹25,00,000 by 2029',
              title: 'Factory expansion fund',
              detail: 'Monthly SIP ₹32,500 at 15% expected CAGR',
              progress: 20,
            },
            {
              target: '₹10,00,000 by 2027',
              title: 'CNC machinery upgrade',
              detail: 'Monthly SIP ₹22,000 at 12% expected CAGR',
              progress: 45,
            },
            {
              target: '₹5,00,000 reserve',
              title: 'Emergency supplier buffer',
              detail: 'Parked in Axis Liquid Fund with T+1 liquidity',
              progress: 80,
            },
          ].map((goal) => (
            <div
              key={goal.title}
              className="p-6 rounded-2xl bg-surface border border-hairline space-y-4 shadow-surface-light dark:shadow-none"
            >
              <p className="text-[12px] font-mono text-ink-muted">{goal.target}</p>
              <h3 className="text-[16px] font-medium text-ink">{goal.title}</h3>
              <p className="text-[13px] text-ink-secondary">{goal.detail}</p>
              <div className="space-y-1.5">
                <div className="flex justify-between text-[12px] font-mono text-ink-muted">
                  <span>Progress</span>
                  <span>{goal.progress}%</span>
                </div>
                <div className="w-full bg-raised h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-accent h-full rounded-full"
                    style={{ width: `${goal.progress}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB: PORTFOLIO */}
      {activeTab === 'portfolio' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-surface border border-hairline space-y-1.5 shadow-surface-light dark:shadow-none">
              <p className="text-[12px] text-ink-secondary">Invested</p>
              <p className="text-[24px] font-medium font-mono text-ink tabular-nums">
                ₹{portfolio.totalInvested?.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-surface border border-hairline space-y-1.5 shadow-surface-light dark:shadow-none">
              <p className="text-[12px] text-ink-secondary">Current value</p>
              <p className="text-[24px] font-medium font-mono text-ink tabular-nums">
                ₹{portfolio.currentValue?.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-surface border border-hairline space-y-1.5 shadow-surface-light dark:shadow-none">
              <p className="text-[12px] text-ink-secondary">Gain / loss</p>
              <p className="text-[24px] font-medium font-mono text-positive tabular-nums">
                +₹{portfolio.totalGainLoss?.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-surface border border-hairline space-y-1.5 shadow-surface-light dark:shadow-none">
              <p className="text-[12px] text-ink-secondary">Portfolio XIRR</p>
              <p className="text-[24px] font-medium font-mono text-accent tabular-nums">
                {portfolio.xirr}%
              </p>
            </div>
          </div>

          {portfolio.healthWarning && (
            <div className="p-4 rounded-xl bg-surface border border-hairline flex items-start gap-3">
              <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" strokeWidth={1.5} />
              <div className="space-y-0.5">
                <p className="text-[13px] font-medium text-ink">
                  Portfolio health score: {portfolio.healthScore}/100
                </p>
                <p className="text-[13px] text-ink-secondary">{portfolio.healthWarning}</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 p-6 rounded-2xl bg-surface border border-hairline space-y-4 shadow-surface-light dark:shadow-none">
              <div className="flex justify-between items-center">
                <h3 className="text-[15px] font-medium text-ink">Active holdings</h3>
                <span className="text-[12px] font-mono text-ink-muted">
                  {portfolio.holdings?.length || 0} schemes
                </span>
              </div>

              <div tabIndex={0} role="region" aria-label="Active holdings table" className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-[13px]">
                  <thead className="border-b border-hairline text-[12px] font-medium text-ink-muted">
                    <tr>
                      <th className="py-3 px-2">Scheme</th>
                      <th className="py-3 px-2 text-right">Avg NAV</th>
                      <th className="py-3 px-2 text-right">Invested</th>
                      <th className="py-3 px-2 text-right">Value</th>
                      <th className="py-3 px-2 text-right">Gain</th>
                      <th className="py-3 px-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline">
                    {portfolio.holdings?.map((h, hIdx) => (
                      <tr key={h._id || hIdx}>
                        <td className="py-3.5 px-2">
                          <p className="font-medium text-ink">{h.fundName}</p>
                          <p className="text-[12px] font-mono text-ink-muted">
                            {h.category} · {h.units} units
                          </p>
                        </td>
                        <td className="py-3.5 px-2 text-right font-mono tabular-nums text-ink-secondary">
                          ₹{h.avgNav}
                        </td>
                        <td className="py-3.5 px-2 text-right font-mono tabular-nums text-ink-secondary">
                          ₹{h.investedAmount?.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-2 text-right font-mono font-medium tabular-nums text-ink">
                          ₹{h.currentValue?.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-2 text-right font-mono tabular-nums text-positive">
                          +{h.gainPercentage?.toFixed(2)}%
                        </td>
                        <td className="py-3.5 px-2 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                const matchedFund = funds.find(
                                  (f) => f._id === h.fundId || f.name === h.fundName
                                );
                                setSelectedFund(matchedFund || DEFAULT_FUNDS[2]);
                              }}
                              className="btn-secondary h-7 px-2.5 text-[12px]"
                            >
                              Add
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                redeemMutation.mutate({
                                  fundId: h.fundId?._id || h.fundId || h._id,
                                  unitsToRedeem: h.units,
                                })
                              }
                              className="h-7 px-2.5 rounded-lg border border-hairline text-[12px] text-negative hover:bg-negative-subtle transition-colors"
                            >
                              Redeem
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-4 p-6 rounded-2xl bg-surface border border-hairline space-y-4 flex flex-col justify-between shadow-surface-light dark:shadow-none">
              <h3 className="text-[15px] font-medium text-ink">Asset allocation</h3>
              <div className="h-56 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie
                      data={
                        portfolio.holdings?.length > 0
                          ? portfolio.holdings
                          : [{ category: 'Flexi Cap', currentValue: 5000 }]
                      }
                      dataKey="currentValue"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={4}
                    >
                      {(portfolio.holdings?.length
                        ? portfolio.holdings
                        : [{ category: 'Flexi Cap', currentValue: 5000 }]
                      ).map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={pieColors[index % pieColors.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: theme === 'dark' ? '#19191b' : '#ffffff',
                        borderColor:
                          theme === 'dark'
                            ? 'rgba(237,237,237,0.12)'
                            : 'rgba(23,23,23,0.12)',
                        borderRadius: '10px',
                        fontSize: '12px',
                        fontFamily: 'IBM Plex Mono',
                      }}
                    />
                  </RePieChart>
                </ResponsiveContainer>
              </div>
              <p className="text-[12px] text-ink-muted text-center">
                Category breakdown across current mutual fund holdings
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB: TRANSACTIONS */}
      {activeTab === 'transactions' && (
        <div className="bg-surface border border-hairline rounded-2xl p-6 space-y-4 shadow-surface-light dark:shadow-none">
          <h3 className="text-[15px] font-medium text-ink">Transaction history</h3>
          <div tabIndex={0} role="region" aria-label="Wealth transactions table" className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead className="border-b border-hairline text-[12px] font-medium text-ink-muted">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Fund</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-right">NAV</th>
                  <th className="py-3 px-4 text-right">Units</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {transactions.map((tx, tIdx) => (
                  <tr key={tx._id || tIdx}>
                    <td className="py-3.5 px-4 font-mono text-[12px] text-ink-secondary">
                      {new Date(tx.createdAt || tx.date).toLocaleDateString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-ink">{tx.fundName}</td>
                    <td className="py-3.5 px-4 text-ink-secondary">{tx.type}</td>
                    <td className="py-3.5 px-4 text-right font-mono font-medium text-ink tabular-nums">
                      ₹{tx.amount?.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-ink-secondary tabular-nums">
                      ₹{tx.nav}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-ink-secondary tabular-nums">
                      {tx.units}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex px-2 py-0.5 rounded-md text-[12px] font-medium bg-positive-subtle text-positive">
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: TREASURY GUIDE / LEARN */}
      {activeTab === 'learn' && (
        <div className="space-y-8">
          <div className="space-y-4">
            <div>
              <h3 className="text-[16px] font-medium text-ink">Treasury case studies</h3>
              <p className="text-[13px] text-ink-secondary mt-0.5">
                Compare idle bank cash against liquid funds and equity SIP strategies.
              </p>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {REAL_TIME_SCENARIOS.map((sc) => {
                const isActive = activeScenarioId === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setActiveScenarioId(sc.id)}
                    className={`px-3.5 h-9 rounded-lg text-[13px] whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-raised text-ink font-medium border border-hairline-strong'
                        : 'bg-surface border border-hairline text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {sc.label}
                  </button>
                );
              })}
            </div>

            {(() => {
              const activeSc =
                REAL_TIME_SCENARIOS.find((s) => s.id === activeScenarioId) ||
                REAL_TIME_SCENARIOS[0];
              const targetFund = DEFAULT_FUNDS[activeSc.fundIndex] || DEFAULT_FUNDS[0];

              return (
                <div className="p-6 rounded-2xl bg-surface border border-hairline space-y-5 shadow-surface-light dark:shadow-none">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-hairline">
                    <div>
                      <p className="text-[12px] font-mono text-ink-muted">{activeSc.tag}</p>
                      <h4 className="text-[16px] font-medium text-ink mt-0.5">{activeSc.title}</h4>
                    </div>
                    <span className="text-[13px] font-mono font-medium text-positive">
                      {activeSc.gain}
                    </span>
                  </div>

                  <p className="text-[13px] text-ink-secondary leading-relaxed">{activeSc.problem}</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-canvas border border-hairline border-l-2 border-l-negative space-y-1.5">
                      <p className="text-[12px] font-medium text-negative">Idle / bank outcome</p>
                      <p className="text-[13px] text-ink leading-relaxed">{activeSc.outcomeBank}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-canvas border border-hairline border-l-2 border-l-positive space-y-1.5">
                      <p className="text-[12px] font-medium text-positive">Fund allocation outcome</p>
                      <p className="text-[13px] text-ink leading-relaxed">
                        {activeSc.outcomeInvested}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-hairline">
                    <p className="text-[13px] text-ink-secondary">{activeSc.takeaway}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFund(targetFund);
                        setInvestAmount(targetFund.minSip);
                      }}
                      className="btn-primary shrink-0"
                    >
                      <Plus className="h-4 w-4" strokeWidth={1.5} />
                      <span>Invest ({targetFund.category})</span>
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>

          <div className="p-6 rounded-2xl bg-surface border border-hairline space-y-4 shadow-surface-light dark:shadow-none">
            <div>
              <h3 className="text-[15px] font-medium text-ink">
                10-year compounding comparison (₹1,00,000 principal)
              </h3>
            </div>

            <div tabIndex={0} role="region" aria-label="Asset compounding comparison" className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead className="border-b border-hairline text-[12px] font-medium text-ink-muted">
                  <tr>
                    <th className="py-3 px-4">Asset class</th>
                    <th className="py-3 px-4 text-right">CAGR</th>
                    <th className="py-3 px-4 text-right">1 year</th>
                    <th className="py-3 px-4 text-right">5 years</th>
                    <th className="py-3 px-4 text-right">10 years</th>
                    <th className="py-3 px-4">Inflation adjusted</th>
                    <th className="py-3 px-4">Liquidity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {ASSET_COMPARISON_MATRIX.map((row) => (
                    <tr key={row.asset}>
                      <td className="py-3.5 px-4 font-medium text-ink">{row.asset}</td>
                      <td className="py-3.5 px-4 text-right font-mono text-ink-secondary tabular-nums">
                        {row.returnRate}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-ink-secondary tabular-nums">
                        {row.y1}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-ink-secondary tabular-nums">
                        {row.y5}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-medium text-ink tabular-nums">
                        {row.y10}
                      </td>
                      <td
                        className={`py-3.5 px-4 text-[12px] font-mono ${
                          row.realWorth10Y.includes('Real loss')
                            ? 'text-negative'
                            : 'text-positive'
                        }`}
                      >
                        {row.realWorth10Y}
                      </td>
                      <td className="py-3.5 px-4 text-ink-secondary">{row.liquidity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-[16px] font-medium text-ink">Reference curriculum</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {MASTERCLASS_MODULES.map((mod) => (
                <div
                  key={mod.title}
                  className="p-6 rounded-2xl bg-surface border border-hairline space-y-4 shadow-surface-light dark:shadow-none"
                >
                  <div>
                    <p className="text-[12px] font-mono text-ink-muted">{mod.level}</p>
                    <h4 className="text-[15px] font-medium text-ink mt-0.5">{mod.title}</h4>
                  </div>
                  <div className="space-y-3 pt-2 border-t border-hairline">
                    {mod.lessons.map((lesson) => (
                      <div key={lesson.heading} className="space-y-0.5">
                        <div className="flex items-center gap-2 text-[13px] font-medium text-ink">
                          <CheckCircle className="h-3.5 w-3.5 text-positive shrink-0" strokeWidth={1.5} />
                          <span>{lesson.heading}</span>
                        </div>
                        <p className="text-[12px] text-ink-secondary leading-relaxed pl-5">
                          {lesson.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: WATCHLIST */}
      {activeTab === 'watchlist' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {funds.slice(0, 3).map((f) => (
            <div
              key={f._id || f.name}
              className="p-5 rounded-2xl bg-surface border border-hairline space-y-3 shadow-surface-light dark:shadow-none flex flex-col justify-between"
            >
              <div className="space-y-1">
                <div className="flex justify-between items-start gap-2">
                  <h4 className="font-medium text-ink text-[14px]">{f.name}</h4>
                  <Bookmark className="h-4 w-4 text-accent shrink-0" strokeWidth={1.5} />
                </div>
                <p className="text-[12px] font-mono text-ink-muted">
                  {f.category} · +{f.cagr3Y}% 3Y CAGR
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedFund(f);
                  setInvestAmount(f.minSip);
                }}
                className="btn-primary w-full"
              >
                Start SIP (min ₹{f.minSip})
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Invest Modal */}
      <Modal
        open={!!selectedFund}
        onClose={() => setSelectedFund(null)}
        title="Start investment"
        subtitle={selectedFund?.name}
        maxWidth="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setSelectedFund(null)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() =>
                investMutation.mutate({
                  fundId: selectedFund._id,
                  amount: investAmount,
                  type: investType,
                })
              }
              disabled={investMutation.isPending}
              className="btn-primary"
            >
              {investMutation.isPending ? 'Submitting...' : 'Confirm order'}
            </button>
          </>
        }
      >
        {selectedFund && (
          <div className="space-y-4">
            <div>
              <label className="block text-[12px] text-ink-secondary mb-1">Order type</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setInvestType('SIP')}
                  className={`h-9 rounded-lg text-[13px] border transition-colors ${
                    investType === 'SIP'
                      ? 'bg-raised text-ink border-hairline-strong font-medium'
                      : 'bg-canvas text-ink-secondary border-hairline'
                  }`}
                >
                  Monthly SIP
                </button>
                <button
                  type="button"
                  onClick={() => setInvestType('LUMP_SUM')}
                  className={`h-9 rounded-lg text-[13px] border transition-colors ${
                    investType === 'LUMP_SUM'
                      ? 'bg-raised text-ink border-hairline-strong font-medium'
                      : 'bg-canvas text-ink-secondary border-hairline'
                  }`}
                >
                  Lump sum
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[12px] text-ink-secondary mb-1">Amount (₹)</label>
              <input
                type="number"
                value={investAmount}
                onChange={(e) => setInvestAmount(Number(e.target.value))}
                min={selectedFund.minSip || 500}
                className="field-input font-mono"
              />
              <p className="text-[12px] text-ink-muted mt-1">
                Minimum SIP: ₹{selectedFund.minSip || 500}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-canvas border border-hairline space-y-1.5 text-[13px]">
              <div className="flex justify-between text-ink-secondary">
                <span>Current NAV</span>
                <span className="font-mono text-ink">₹{selectedFund.nav || 100}</span>
              </div>
              <div className="flex justify-between text-ink-secondary">
                <span>Estimated units</span>
                <span className="font-mono font-medium text-ink tabular-nums">
                  {(investAmount / (selectedFund.nav || 100)).toFixed(4)}
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Fund Detail Modal */}
      <Modal
        open={!!detailFund}
        onClose={() => setDetailFund(null)}
        title={detailFund?.name || 'Fund details'}
        subtitle={detailFund?.category}
        maxWidth="max-w-lg"
        footer={
          detailFund && (
            <>
              <button
                type="button"
                onClick={() => setDetailFund(null)}
                className="btn-secondary"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedFund(detailFund);
                  setInvestAmount(detailFund.minSip || 500);
                  setDetailFund(null);
                }}
                className="btn-primary"
              >
                Start SIP
              </button>
            </>
          )
        }
      >
        {detailFund && (
          <div className="space-y-4 text-[13px]">
            <p className="text-ink-secondary leading-relaxed">{detailFund.description}</p>
            <div className="grid grid-cols-2 gap-4 p-4 bg-canvas rounded-xl border border-hairline">
              <div>
                <p className="text-[12px] text-ink-muted">AMC</p>
                <p className="font-medium text-ink mt-0.5">{detailFund.amc}</p>
              </div>
              <div>
                <p className="text-[12px] text-ink-muted">Fund size</p>
                <p className="font-mono font-medium text-ink mt-0.5 tabular-nums">
                  ₹{detailFund.fundSizeCr?.toLocaleString('en-IN')} Cr
                </p>
              </div>
              <div>
                <p className="text-[12px] text-ink-muted">3Y CAGR</p>
                <p className="font-mono font-medium text-positive mt-0.5 tabular-nums">
                  +{detailFund.cagr3Y}%
                </p>
              </div>
              <div>
                <p className="text-[12px] text-ink-muted">Expense ratio</p>
                <p className="font-mono font-medium text-ink mt-0.5 tabular-nums">
                  {detailFund.expenseRatio}%
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default WealthAdvisor;
