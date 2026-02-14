"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Calculator,
  Coins,
  TrendingUp,
  RefreshCw,
  AlertCircle,
  CircleDollarSign,
  Scale,
  Info,
  CheckCircle2,
  XCircle,
  Sparkles,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface NisabThresholds {
  gold: {
    weight: number;
    unit_price: number;
    nisab_amount: number;
  };
  silver: {
    weight: number;
    unit_price: number;
    nisab_amount: number;
  };
}

interface ZakatData {
  code: number;
  status: string;
  calculation_standard: string;
  currency: string;
  weight_unit: string;
  updated_at: string;
  data: {
    nisab_thresholds: NisabThresholds;
    zakat_rate: string;
    notes: string;
  };
}

// Popular currencies
const POPULAR_CURRENCIES = [
  { code: "usd", name: "US Dollar", symbol: "$" },
  { code: "gbp", name: "British Pound", symbol: "£" },
  { code: "eur", name: "Euro", symbol: "€" },
  { code: "sar", name: "Saudi Riyal", symbol: "ر.س" },
  { code: "aed", name: "UAE Dirham", symbol: "د.إ" },
  { code: "inr", name: "Indian Rupee", symbol: "₹" },
  { code: "pkr", name: "Pakistani Rupee", symbol: "₨" },
  { code: "bdt", name: "Bangladeshi Taka", symbol: "৳" },
  { code: "myr", name: "Malaysian Ringgit", symbol: "RM" },
  { code: "idr", name: "Indonesian Rupiah", symbol: "Rp" },
  { code: "try", name: "Turkish Lira", symbol: "₺" },
  { code: "egp", name: "Egyptian Pound", symbol: "E£" },
];

// Default fallback values
const DEFAULT_ZAKAT_DATA: ZakatData = {
  code: 200,
  status: "success",
  calculation_standard: "classical",
  currency: "usd",
  weight_unit: "gram",
  updated_at: new Date().toISOString(),
  data: {
    nisab_thresholds: {
      gold: { weight: 87.48, unit_price: 65, nisab_amount: 5686.20 },
      silver: { weight: 612.36, unit_price: 0.75, nisab_amount: 459.27 },
    },
    zakat_rate: "2.5%",
    notes: "Nisab values are estimated. Please verify with current market rates.",
  },
};

export default function ZakatPage() {
  const [zakatData, setZakatData] = useState<ZakatData>(DEFAULT_ZAKAT_DATA);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Settings
  const [currency, setCurrency] = useState("usd");
  const [standard, setStandard] = useState("classical");
  const [unit, setUnit] = useState("g");
  
  // Calculator inputs
  const [goldValue, setGoldValue] = useState("0");
  const [silverValue, setSilverValue] = useState("0");
  const [cash, setCash] = useState("0");
  const [investments, setInvestments] = useState("0");
  const [receivables, setReceivables] = useState("0");
  const [debts, setDebts] = useState("0");
  const [liabilities, setLiabilities] = useState("0");
  
  // Results
  const [zakatDue, setZakatDue] = useState<number | null>(null);
  const [nisabMet, setNisabMet] = useState<boolean | null>(null);
  const [nisabType, setNisabType] = useState<"gold" | "silver">("silver");
  const [totalAssets, setTotalAssets] = useState<number>(0);
  const [netWorth, setNetWorth] = useState<number>(0);

  const fetchZakatData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(
        `/api/zakat?currency=${currency}&standard=${standard}&unit=${unit}`,
        { signal: controller.signal }
      );
      clearTimeout(timeoutId);
      
      if (response.ok) {
        const data = await response.json();
        if (data.code === 200 && data.status === 'success') {
          setZakatData(data);
        } else {
          throw new Error(data.message || 'API error');
        }
      }
    } catch (err) {
      console.error('Error fetching zakat data:', err);
      setError('Using estimated values. Verify with current market rates.');
    } finally {
      setIsLoading(false);
    }
  }, [currency, standard, unit]);

  const calculateZakat = () => {
    const gold = parseFloat(goldValue || "0");
    const silver = parseFloat(silverValue || "0");
    const cashVal = parseFloat(cash || "0");
    const investmentsVal = parseFloat(investments || "0");
    const receivablesVal = parseFloat(receivables || "0");
    const debtsVal = parseFloat(debts || "0");
    const liabilitiesVal = parseFloat(liabilities || "0");
    
    const assets = gold + silver + cashVal + investmentsVal + receivablesVal;
    const totalDeductions = debtsVal + liabilitiesVal;
    const net = assets - totalDeductions;
    
    setTotalAssets(assets);
    setNetWorth(net);
    
    // Use silver nisab as it's more beneficial to the poor (lower threshold)
    const silverNisab = zakatData.data.nisab_thresholds.silver.nisab_amount;
    const goldNisab = zakatData.data.nisab_thresholds.gold.nisab_amount;
    
    // Check against silver nisab (more inclusive)
    const meetsNisab = net >= silverNisab;
    setNisabMet(meetsNisab);
    setNisabType("silver");
    
    if (meetsNisab) {
      const zakat = net * 0.025; // 2.5%
      setZakatDue(zakat);
    } else {
      setZakatDue(0);
    }
  };

  // Fetch data on mount and when settings change
  useEffect(() => {
    fetchZakatData();
  }, [fetchZakatData]);

  const formatCurrency = (amount: number) => {
    const curr = POPULAR_CURRENCIES.find(c => c.code === zakatData.currency) || 
                 { symbol: zakatData.currency.toUpperCase() };
    
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: zakatData.currency.toUpperCase(),
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-100 mb-4">
            <Coins className="h-8 w-8 text-amber-600" />
          </div>
          <h1 className="text-3xl md:text-4xl font-heading font-bold mb-2">Zakat Calculator</h1>
          <p className="text-gray-600">Calculate your Zakat with real-time Nisab values</p>
        </div>

        {/* Settings Card */}
        <Card className="mb-6 bg-gradient-to-r from-slate-50 to-gray-50 border-slate-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <Scale className="h-5 w-5 text-slate-600" />
              <span className="font-medium">Calculation Settings</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label className="text-sm text-gray-600">Currency</Label>
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {POPULAR_CURRENCIES.map((curr) => (
                      <SelectItem key={curr.code} value={curr.code}>
                        {curr.symbol} {curr.code.toUpperCase()} - {curr.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label className="text-sm text-gray-600">Standard</Label>
                <Select value={standard} onValueChange={setStandard}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="classical">
                      Classical (87.48g Gold / 612.36g Silver)
                    </SelectItem>
                    <SelectItem value="common">
                      Common (85g Gold / 595g Silver)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label className="text-sm text-gray-600">Weight Unit</Label>
                <Select value={unit} onValueChange={setUnit}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="g">Grams (g)</SelectItem>
                    <SelectItem value="oz">Ounces (oz)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Nisab Values */}
        <Card className="mb-6 bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-amber-600" />
                <span className="font-medium">Current Nisab Values</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">
                  {zakatData.calculation_standard === 'classical' ? 'Classical' : 'Common'}
                </Badge>
                <Badge className="bg-amber-500">{zakatData.currency.toUpperCase()}</Badge>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-white rounded-lg border border-amber-100 shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
                    <Sparkles className="h-4 w-4 text-amber-600" />
                  </div>
                  <span className="text-sm text-gray-600">Gold Nisab</span>
                </div>
                <div className="text-2xl font-bold text-amber-700">
                  {formatCurrency(zakatData.data.nisab_thresholds.gold.nisab_amount)}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {zakatData.data.nisab_thresholds.gold.weight}{unit === 'g' ? 'g' : 'oz'} @ {formatCurrency(zakatData.data.nisab_thresholds.gold.unit_price)}/{unit === 'g' ? 'g' : 'oz'}
                </div>
              </div>
              
              <div className="p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                    <Coins className="h-4 w-4 text-gray-600" />
                  </div>
                  <span className="text-sm text-gray-600">Silver Nisab</span>
                  <Badge className="bg-green-500 text-xs ml-auto">Recommended</Badge>
                </div>
                <div className="text-2xl font-bold text-gray-700">
                  {formatCurrency(zakatData.data.nisab_thresholds.silver.nisab_amount)}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {zakatData.data.nisab_thresholds.silver.weight}{unit === 'g' ? 'g' : 'oz'} @ {formatCurrency(zakatData.data.nisab_thresholds.silver.unit_price)}/{unit === 'g' ? 'g' : 'oz'}
                </div>
              </div>
            </div>
            
            <div className="mt-4 flex items-center justify-between text-sm">
              <div className="text-gray-500">
                <span className="font-medium">Last Updated:</span> {formatDate(zakatData.updated_at)}
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={fetchZakatData}
                disabled={isLoading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Error Message */}
        {error && (
          <Card className="mb-6 bg-amber-50 border-amber-200">
            <CardContent className="p-3">
              <p className="text-sm text-amber-700">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Calculator */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-primary" />
              Calculate Your Zakat
            </CardTitle>
            <p className="text-sm text-gray-500">
              Enter your assets and liabilities in {zakatData.currency.toUpperCase()}
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Assets Section */}
            <div>
              <h4 className="font-medium text-gray-700 mb-3 flex items-center gap-2">
                <CircleDollarSign className="h-4 w-4 text-green-600" />
                Assets (Zakatable)
              </h4>
              <div className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Gold Value</Label>
                    <Input
                      type="number"
                      value={goldValue}
                      onChange={(e) => setGoldValue(e.target.value)}
                      placeholder="0.00"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Silver Value</Label>
                    <Input
                      type="number"
                      value={silverValue}
                      onChange={(e) => setSilverValue(e.target.value)}
                      placeholder="0.00"
                      className="mt-1"
                    />
                  </div>
                </div>
                <div>
                  <Label>Cash & Bank Balances</Label>
                  <Input
                    type="number"
                    value={cash}
                    onChange={(e) => setCash(e.target.value)}
                    placeholder="0.00"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Investments, Stocks & Savings</Label>
                  <Input
                    type="number"
                    value={investments}
                    onChange={(e) => setInvestments(e.target.value)}
                    placeholder="0.00"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Money Owed to You (Receivables)</Label>
                  <Input
                    type="number"
                    value={receivables}
                    onChange={(e) => setReceivables(e.target.value)}
                    placeholder="0.00"
                    className="mt-1"
                  />
                </div>
              </div>
            </div>

            {/* Deductions Section */}
            <div>
              <h4 className="font-medium text-gray-700 mb-3 flex items-center gap-2">
                <CircleDollarSign className="h-4 w-4 text-red-600" />
                Deductions
              </h4>
              <div className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Debts You Owe</Label>
                    <Input
                      type="number"
                      value={debts}
                      onChange={(e) => setDebts(e.target.value)}
                      placeholder="0.00"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Other Liabilities</Label>
                    <Input
                      type="number"
                      value={liabilities}
                      onChange={(e) => setLiabilities(e.target.value)}
                      placeholder="0.00"
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>
            </div>
            
            <Button 
              className="w-full bg-primary hover:bg-primary/90"
              onClick={calculateZakat}
              size="lg"
            >
              <Calculator className="h-5 w-5 mr-2" />
              Calculate Zakat
            </Button>
          </CardContent>
        </Card>

        {/* Results */}
        <AnimatePresence>
          {zakatDue !== null && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {/* Summary Card */}
              <Card className="mb-4 bg-slate-50">
                <CardContent className="p-4">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <div className="text-sm text-gray-600">Total Assets</div>
                      <div className="text-lg font-bold text-green-600">{formatCurrency(totalAssets)}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Net Worth</div>
                      <div className="text-lg font-bold text-blue-600">{formatCurrency(netWorth)}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Main Result Card */}
              <Card className={`mb-6 ${nisabMet ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
                <CardContent className="p-6 text-center">
                  {nisabMet ? (
                    <>
                      <div className="flex items-center justify-center mb-4">
                        <CheckCircle2 className="h-12 w-12 text-green-500" />
                      </div>
                      <div className="text-sm text-gray-600 mb-2">Your Zakat Due ({zakatData.data.zakat_rate})</div>
                      <div className="text-5xl font-bold text-green-700 mb-4">
                        {formatCurrency(zakatDue)}
                      </div>
                      <div className="inline-flex items-center gap-2 bg-green-100 px-4 py-2 rounded-full">
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        <span className="text-sm text-green-700">
                          Above {nisabType === 'silver' ? 'Silver' : 'Gold'} Nisab ({formatCurrency(zakatData.data.nisab_thresholds[nisabType].nisab_amount)})
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center justify-center mb-4">
                        <XCircle className="h-12 w-12 text-gray-400" />
                      </div>
                      <div className="text-2xl font-bold text-gray-700 mb-2">
                        No Zakat Due
                      </div>
                      <p className="text-gray-600 mb-4">
                        Your net worth is below the Nisab threshold
                      </p>
                      <div className="inline-flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-full">
                        <Info className="h-4 w-4 text-gray-600" />
                        <span className="text-sm text-gray-600">
                          Silver Nisab: {formatCurrency(zakatData.data.nisab_thresholds.silver.nisab_amount)}
                        </span>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Info Card */}
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800 space-y-2">
                <p>
                  <strong>About Zakat:</strong> Zakat is one of the Five Pillars of Islam. 
                  It is obligatory for Muslims whose wealth exceeds the Nisab threshold for one lunar year.
                </p>
                <p>
                  <strong>Nisab:</strong> The minimum threshold of wealth. Silver Nisab is commonly used 
                  as it&apos;s more beneficial to the poor (lower threshold).
                </p>
                <p>
                  <strong>Rate:</strong> {zakatData.data.zakat_rate} of eligible assets held for one lunar year.
                </p>
                <p className="text-xs text-blue-600 mt-2">
                  {zakatData.data.notes}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Reference */}
        <Card className="mt-4 bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200">
          <CardContent className="p-4">
            <h4 className="font-medium text-purple-800 mb-3 flex items-center gap-2">
              <Info className="h-4 w-4" />
              Quick Reference
            </h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="bg-white p-3 rounded-lg border">
                <div className="font-medium text-purple-700">Gold Nisab</div>
                <div className="text-gray-600">87.48 grams (classical)</div>
                <div className="text-gray-600">85 grams (common)</div>
              </div>
              <div className="bg-white p-3 rounded-lg border">
                <div className="font-medium text-purple-700">Silver Nisab</div>
                <div className="text-gray-600">612.36 grams (classical)</div>
                <div className="text-gray-600">595 grams (common)</div>
              </div>
            </div>
            <p className="text-xs text-purple-600 mt-3">
              💡 <strong>Tip:</strong> Using the Silver Nisab is recommended as it benefits more people and is the more cautious approach.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
