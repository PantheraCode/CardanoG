'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useCreateRecurringSchedule } from '@/hooks/use-payroll';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import type { PayrollEntryInput } from '@cardanopay/shared';

interface EmployeeRow extends PayrollEntryInput {
  id: string;
}

function parseCSV(csvText: string): EmployeeRow[] {
  const lines = csvText.trim().split('\n');
  const employees: EmployeeRow[] = [];

  const startIndex = lines[0].toLowerCase().includes('address') ? 1 : 0;

  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const parts = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || [];
    const cleanParts = parts.map((p) => p.replace(/^"|"$/g, '').trim());

    if (cleanParts.length >= 2) {
      employees.push({
        id: crypto.randomUUID(),
        address: cleanParts[0],
        amount: cleanParts[1],
        name: cleanParts[2] || undefined,
      });
    }
  }

  return employees;
}

function calculateNextRun(frequency: string, dayOfWeek?: number, dayOfMonth?: number): string {
  const now = new Date();
  let nextRun = new Date(now);

  if (frequency === 'WEEKLY') {
    const currentDay = now.getDay();
    const targetDay = dayOfWeek || 5; // Default to Friday
    const daysUntilTarget = (targetDay - currentDay + 7) % 7 || 7;
    nextRun.setDate(now.getDate() + daysUntilTarget);
  } else if (frequency === 'BIWEEKLY') {
    const currentDay = now.getDay();
    const targetDay = dayOfWeek || 5;
    const daysUntilTarget = (targetDay - currentDay + 7) % 7 || 7;
    nextRun.setDate(now.getDate() + daysUntilTarget);
  } else if (frequency === 'MONTHLY') {
    const targetDay = dayOfMonth || 1;
    nextRun.setDate(targetDay);
    if (nextRun <= now) {
      nextRun.setMonth(nextRun.getMonth() + 1);
    }
  }

  return nextRun.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function RecurringPayrollForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [frequency, setFrequency] = useState<'WEEKLY' | 'BIWEEKLY' | 'MONTHLY'>('MONTHLY');
  const [dayOfWeek, setDayOfWeek] = useState<number>(5); // Friday
  const [dayOfMonth, setDayOfMonth] = useState<number>(1);
  const [asset, setAsset] = useState('lovelace');
  const [employees, setEmployees] = useState<EmployeeRow[]>([
    { id: crypto.randomUUID(), address: '', amount: '', name: '' },
  ]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createSchedule = useCreateRecurringSchedule();

  const addEmployee = () => {
    setEmployees([...employees, { id: crypto.randomUUID(), address: '', amount: '', name: '' }]);
  };

  const removeEmployee = (id: string) => {
    if (employees.length > 1) {
      setEmployees(employees.filter((emp) => emp.id !== id));
    }
  };

  const updateEmployee = (id: string, field: keyof EmployeeRow, value: string) => {
    setEmployees(employees.map((emp) => (emp.id === id ? { ...emp, [field]: value } : emp)));
  };

  const handleCSVImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      try {
        const importedEmployees = parseCSV(text);
        if (importedEmployees.length > 0) {
          setEmployees(importedEmployees);
          setErrors({});
        } else {
          setErrors({ csv: 'No valid employee data found in CSV file' });
        }
      } catch (error) {
        setErrors({ csv: 'Failed to parse CSV file. Please check the format.' });
      }
    };
    reader.readAsText(file);
  };

  const calculateTotal = () => {
    return employees.reduce((sum, emp) => {
      const amount = parseFloat(emp.amount);
      return sum + (isNaN(amount) ? 0 : amount);
    }, 0);
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (frequency === 'WEEKLY' || frequency === 'BIWEEKLY') {
      if (dayOfWeek < 0 || dayOfWeek > 6) {
        newErrors.dayOfWeek = 'Invalid day of week';
      }
    }

    if (frequency === 'MONTHLY') {
      if (dayOfMonth < 1 || dayOfMonth > 31) {
        newErrors.dayOfMonth = 'Day of month must be between 1 and 31';
      }
    }

    employees.forEach((emp, index) => {
      if (!emp.address.trim()) {
        newErrors[`address_${index}`] = 'Address is required';
      }
      const amount = parseFloat(emp.amount);
      if (isNaN(amount) || amount <= 0) {
        newErrors[`amount_${index}`] = 'Valid amount is required';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      const employeeData = employees.map(({ id, ...emp }) => ({
        ...emp,
        name: emp.name || undefined,
      }));

      await createSchedule.mutateAsync({
        frequency,
        dayOfWeek: frequency === 'WEEKLY' || frequency === 'BIWEEKLY' ? dayOfWeek : undefined,
        dayOfMonth: frequency === 'MONTHLY' ? dayOfMonth : undefined,
        employees: employeeData,
        asset,
      });

      router.push('/payroll/recurring' as any);
    } catch (error: any) {
      setErrors({
        submit: error.message || 'Failed to create recurring schedule',
      });
    }
  };

  const total = calculateTotal();
  const formattedTotal =
    asset === 'lovelace' || asset === 'ADA'
      ? `₳${(total / 1_000_000).toFixed(2)}`
      : `${total.toFixed(2)} ${asset}`;

  const nextRun = calculateNextRun(
    frequency,
    frequency === 'WEEKLY' || frequency === 'BIWEEKLY' ? dayOfWeek : undefined,
    frequency === 'MONTHLY' ? dayOfMonth : undefined
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Schedule Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Schedule Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="frequency">Frequency</Label>
            <Select
              id="frequency"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as any)}
            >
              <option value="WEEKLY">Weekly</option>
              <option value="BIWEEKLY">Bi-weekly</option>
              <option value="MONTHLY">Monthly</option>
            </Select>
          </div>

          {(frequency === 'WEEKLY' || frequency === 'BIWEEKLY') && (
            <div>
              <Label htmlFor="dayOfWeek">Day of Week</Label>
              <Select
                id="dayOfWeek"
                value={dayOfWeek.toString()}
                onChange={(e) => setDayOfWeek(parseInt(e.target.value))}
                error={errors.dayOfWeek}
              >
                <option value="0">Sunday</option>
                <option value="1">Monday</option>
                <option value="2">Tuesday</option>
                <option value="3">Wednesday</option>
                <option value="4">Thursday</option>
                <option value="5">Friday</option>
                <option value="6">Saturday</option>
              </Select>
            </div>
          )}

          {frequency === 'MONTHLY' && (
            <div>
              <Label htmlFor="dayOfMonth">Day of Month</Label>
              <Input
                id="dayOfMonth"
                type="number"
                min="1"
                max="31"
                value={dayOfMonth}
                onChange={(e) => setDayOfMonth(parseInt(e.target.value))}
                error={errors.dayOfMonth}
              />
            </div>
          )}

          <div>
            <Label htmlFor="asset">Asset</Label>
            <Select id="asset" value={asset} onChange={(e) => setAsset(e.target.value)}>
              <option value="lovelace">ADA</option>
              <option value="USDC">USDC</option>
              <option value="DJED">DJED</option>
              <option value="iUSD">iUSD</option>
            </Select>
          </div>

          <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
            <p className="text-sm font-medium text-blue-800">Next Scheduled Run:</p>
            <p className="text-lg font-bold text-blue-900">{nextRun}</p>
          </div>
        </CardContent>
      </Card>

      {/* Employee List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Employees</CardTitle>
            <div className="flex gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleCSVImport}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
              >
                Import CSV
              </Button>
              <Button type="button" variant="outline" onClick={addEmployee}>
                Add Employee
              </Button>
            </div>
          </div>
          {errors.csv && <p className="text-sm text-red-500 mt-2">{errors.csv}</p>}
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {employees.map((employee, index) => (
              <div key={employee.id} className="flex gap-4 items-start">
                <div className="flex-1">
                  <Label htmlFor={`address_${index}`}>Wallet Address</Label>
                  <Input
                    id={`address_${index}`}
                    placeholder="addr_test1..."
                    value={employee.address}
                    onChange={(e) => updateEmployee(employee.id, 'address', e.target.value)}
                    error={errors[`address_${index}`]}
                  />
                </div>
                <div className="w-48">
                  <Label htmlFor={`amount_${index}`}>Amount</Label>
                  <Input
                    id={`amount_${index}`}
                    type="text"
                    placeholder="1000000"
                    value={employee.amount}
                    onChange={(e) => updateEmployee(employee.id, 'amount', e.target.value)}
                    error={errors[`amount_${index}`]}
                  />
                </div>
                <div className="w-48">
                  <Label htmlFor={`name_${index}`}>Name (Optional)</Label>
                  <Input
                    id={`name_${index}`}
                    placeholder="John Doe"
                    value={employee.name || ''}
                    onChange={(e) => updateEmployee(employee.id, 'name', e.target.value)}
                  />
                </div>
                <div className="pt-8">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeEmployee(employee.id)}
                    disabled={employees.length === 1}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Frequency:</span>
              <span className="font-medium">{frequency}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Employees:</span>
              <span className="font-medium">{employees.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Amount per Run:</span>
              <span className="font-medium text-lg">{formattedTotal}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Submit */}
      {errors.submit && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-600">{errors.submit}</p>
        </div>
      )}

      <div className="flex gap-4 justify-end">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" disabled={createSchedule.isPending}>
          {createSchedule.isPending ? 'Creating...' : 'Create Recurring Schedule'}
        </Button>
      </div>
    </form>
  );
}
