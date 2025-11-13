'use client';

import { useState, useEffect } from 'react';
import { useCancelRecurringSchedule } from '@/hooks/use-payroll';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/stores/auth-store';

interface RecurringSchedule {
  id: string;
  frequency: string;
  dayOfWeek?: number;
  dayOfMonth?: number;
  employeeCount: number;
  asset: string;
  active: boolean;
  nextRun: string;
  createdAt: string;
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function formatNextRun(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function RecurringPayrollList() {
  const token = useAuthStore((state) => state.token);
  const [schedules, setSchedules] = useState<RecurringSchedule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const cancelSchedule = useCancelRecurringSchedule();

  const fetchSchedules = async () => {
    if (!token) return;

    try {
      setIsLoading(true);
      const data = await apiClient.get<{ schedules: RecurringSchedule[] }>(
        '/api/payroll/schedules',
        token
      );
      setSchedules(data.schedules || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load recurring schedules');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedules();
  }, [token]);

  const handleCancel = async (scheduleId: string) => {
    if (!confirm('Are you sure you want to cancel this recurring schedule?')) {
      return;
    }

    try {
      await cancelSchedule.mutateAsync(scheduleId);
      fetchSchedules();
    } catch (err: any) {
      alert(err.message || 'Failed to cancel schedule');
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center py-8">
            <div className="text-muted-foreground">Loading recurring schedules...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center py-8">
            <div className="text-red-500">{error}</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recurring Schedules</CardTitle>
      </CardHeader>
      <CardContent>
        {schedules.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No recurring schedules found. Create your first schedule to automate payroll.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Frequency</TableHead>
                <TableHead>Schedule</TableHead>
                <TableHead>Employees</TableHead>
                <TableHead>Asset</TableHead>
                <TableHead>Next Run</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {schedules.map((schedule) => (
                <TableRow key={schedule.id}>
                  <TableCell className="font-medium">{schedule.frequency}</TableCell>
                  <TableCell>
                    {schedule.frequency === 'WEEKLY' || schedule.frequency === 'BIWEEKLY'
                      ? DAY_NAMES[schedule.dayOfWeek || 0]
                      : `Day ${schedule.dayOfMonth}`}
                  </TableCell>
                  <TableCell>{schedule.employeeCount}</TableCell>
                  <TableCell>{schedule.asset === 'lovelace' ? 'ADA' : schedule.asset}</TableCell>
                  <TableCell>{formatNextRun(schedule.nextRun)}</TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        schedule.active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {schedule.active ? 'Active' : 'Inactive'}
                    </span>
                  </TableCell>
                  <TableCell>
                    {schedule.active && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCancel(schedule.id)}
                        disabled={cancelSchedule.isPending}
                      >
                        Cancel
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
