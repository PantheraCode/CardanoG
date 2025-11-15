'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Icons } from '@/components/ui/icons';

interface CurrencyConverterProps {
  onAmountChange?: (amount: string, currency: string) => void;
}

export function CurrencyConverter({ onAmountChange }: CurrencyConverterProps) {
  const [fromAmount, setFromAmount] = useState('');
  const [fromCurrency, setFromCurrency] = useState('ADA');
  const [toAmount, setToAmount] = useState('');
  const [toCurrency, setToCurrency] = useState('USD');
  const [exchangeRate, setExchangeRate] = useState(0.35); // Mock rate
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Mock exchange rates (in production, fetch from API)
  const rates: Record<string, Record<string, number>> = {
    ADA: { USD: 0.35, EUR: 0.32, GBP: 0.28, USDC: 0.35, DJED: 0.35 },
    USD: { ADA: 2.86, EUR: 0.92, GBP: 0.79, USDC: 1.0, DJED: 1.0 },
    EUR: { ADA: 3.13, USD: 1.09, GBP: 0.86, USDC: 1.09, DJED: 1.09 },
    GBP: { ADA: 3.57, USD: 1.27, EUR: 1.16, USDC: 1.27, DJED: 1.27 },
    USDC: { ADA: 2.86, USD: 1.0, EUR: 0.92, GBP: 0.79, DJED: 1.0 },
    DJED: { ADA: 2.86, USD: 1.0, EUR: 0.92, GBP: 0.79, USDC: 1.0 },
  };

  useEffect(() => {
    if (fromAmount && !isNaN(parseFloat(fromAmount))) {
      const rate = rates[fromCurrency]?.[toCurrency] || 1;
      setExchangeRate(rate);
      const converted = (parseFloat(fromAmount) * rate).toFixed(2);
      setToAmount(converted);
    } else {
      setToAmount('');
    }
  }, [fromAmount, fromCurrency, toCurrency]);

  const handleSwap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    setFromAmount(toAmount);
  };

  const handleFromAmountChange = (value: string) => {
    setFromAmount(value);
    onAmountChange?.(value, fromCurrency);
  };

  return (
    <Card className="bg-white border border-border p-6 shadow-sm">
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-bold text-foreground mb-1">Currency Converter</h3>
          <p className="text-sm text-muted-foreground">Real-time conversion rates</p>
        </div>

        {/* From Currency */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">From</label>
          <div className="flex gap-2">
            <Input
              type="number"
              placeholder="0.00"
              value={fromAmount}
              onChange={(e) => handleFromAmountChange(e.target.value)}
              className="flex-1"
            />
            <Select
              value={fromCurrency}
              onChange={(e) => setFromCurrency(e.target.value)}
              className="w-32"
            >
              <option value="ADA">ADA</option>
              <option value="USDC">USDC</option>
              <option value="DJED">DJED</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
            </Select>
          </div>
        </div>

        {/* Swap Button */}
        <div className="flex justify-center">
          <button
            onClick={handleSwap}
            className="w-10 h-10 rounded-full bg-primary/10 hover:bg-primary/20 flex items-center justify-center transition-colors group"
          >
            <svg
              className="w-5 h-5 text-primary group-hover:rotate-180 transition-transform duration-300"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M7 10L12 15L17 10H7Z"
                fill="currentColor"
              />
              <path
                d="M7 14L12 9L17 14H7Z"
                fill="currentColor"
              />
            </svg>
          </button>
        </div>

        {/* To Currency */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">To</label>
          <div className="flex gap-2">
            <Input
              type="number"
              placeholder="0.00"
              value={toAmount}
              readOnly
              className="flex-1 bg-gray-50"
            />
            <Select
              value={toCurrency}
              onChange={(e) => setToCurrency(e.target.value)}
              className="w-32"
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
              <option value="ADA">ADA</option>
              <option value="USDC">USDC</option>
              <option value="DJED">DJED</option>
            </Select>
          </div>
        </div>

        {/* Exchange Rate Info */}
        {fromAmount && toAmount && (
          <div className="pt-4 border-t border-border">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Exchange Rate</span>
              <span className="font-semibold text-foreground">
                1 {fromCurrency} = {exchangeRate.toFixed(4)} {toCurrency}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground mt-2">
              <span>Last updated</span>
              <span>{lastUpdated.toLocaleTimeString()}</span>
            </div>
          </div>
        )}

        {/* Quick Conversion Buttons */}
        <div className="grid grid-cols-4 gap-2">
          {['10', '50', '100', '500'].map((amount) => (
            <button
              key={amount}
              onClick={() => handleFromAmountChange(amount)}
              className="px-3 py-2 rounded-lg border border-border hover:border-primary hover:bg-primary/5 text-sm font-medium text-foreground transition-all"
            >
              {amount}
            </button>
          ))}
        </div>
      </div>
    </Card>
  );
}
