'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useCreatePayrollBatch } from '@/hooks/use-payroll';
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

  // Skip header row if it exists
  const startIndex = lines[0].toLowerCase().includes('address') ? 1 : 0;

  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Split by comma, handling quoted values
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

export function PayrollCreationForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [payPeriod, setPayPeriod] = useState('');
  const [asset, setAsset] = useState('lovelace');
  const [employees, setEmployees] = useState<EmployeeRow[]>([
    { id: crypto.randomUUID(), address: '', amount: '', name: '' },
  ]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createBatch = useCreatePayrollBatch();

  const addEmployee = () => {
    setEmployees([...employees, { id: crypto.randomUUID(), address: '', amount: '', name: '' }]);
  };

  const removeEmployee = (id: string) => {
    if (employees.length > 1) {
      setEmployees(employees.filter((emp) => emp.id !== id));
    }
  };

  const updateEmployee = (id: string, field: keyof EmployeeRow, value: string) => {
    setEmployees(
      employees.map((emp) => (emp.id === id ? { ...emp, [field]: value } : emp))
    );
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

    if (!payPeriod.trim()) {
      newErrors.payPeriod = 'Pay period is required';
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

      const result = await createBatch.mutateAsync({
        payPeriod,
        employees: employeeData,
        asset,
      });

      router.push(`/payroll/${result.id}` as any);
    } catch (error: any) {
      setErrors({
        submit: error.message || 'Failed to create payroll batch',
      });
    }
  };

  const total = calculateTotal();
  const formattedTotal =
    asset === 'lovelace' || asset === 'ADA'
      ? `₳${(total / 1_000_000).toFixed(2)}`
      : `${total.toFixed(2)} ${asset}`;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Payroll Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="payPeriod">Pay Period</Label>
            <Input
              id="payPeriod"
              placeholder="e.g., 2024-01 or January 2024"
              value={payPeriod}
              onChange={(e) => setPayPeriod(e.target.value)}
              error={errors.payPeriod}
            />
          </div>

          <div>
            <Label htmlFor="asset">Asset</Label>
            <Select id="asset" value={asset} onChange={(e) => setAsset(e.target.value)}>
              <option value="lovelace">ADA</option>
              <option value="USDC">USDC</option>
              <option value="DJED">DJED</option>
              <option value="iUSD">iUSD</option>
            </Select>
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

          {/* CSV Format Help */}
          <div className="mt-4 p-4 bg-muted rounded-md">
            <p className="text-sm font-medium mb-2">CSV Format:</p>
            <code className="text-xs">
              address,amount,name
              <br />
              addr_test1...,1000000,John Doe
              <br />
              addr_test1...,1500000,Jane Smith
            </code>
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
              <span className="text-muted-foreground">Total Employees:</span>
              <span className="font-medium">{employees.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Amount:</span>
              <span className="font-medium text-lg">{formattedTotal}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Estimated Fee:</span>
              <span className="font-medium">~₳0.50</span>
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
        <Button type="submit" disabled={createBatch.isPending}>
          {createBatch.isPending ? 'Creating...' : 'Create Payroll Batch'}
        </Button>
      </div>
    </form>
  );
}
