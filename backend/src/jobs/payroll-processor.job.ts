import { payrollService } from '../services/payroll.service';

/**
 * Payroll Processor Job
 * Background job that processes due recurring payroll schedules
 */
export class PayrollProcessorJob {
  private intervalId: NodeJS.Timeout | null = null;
  private isRunning: boolean = false;
  private readonly CHECK_INTERVAL = 60000; // Check every 1 minute

  /**
   * Start the payroll processor job
   */
  start(): void {
    if (this.intervalId) {
      console.warn('⚠️ Payroll processor job is already running');
      return;
    }

    console.log('🚀 Starting payroll processor job...');

    // Run immediately on start
    this.processSchedules();

    // Then run on interval
    this.intervalId = setInterval(() => {
      this.processSchedules();
    }, this.CHECK_INTERVAL);

    console.log(`✅ Payroll processor job started (checking every ${this.CHECK_INTERVAL / 1000}s)`);
  }

  /**
   * Stop the payroll processor job
   */
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log('🛑 Payroll processor job stopped');
    }
  }

  /**
   * Process due schedules
   */
  private async processSchedules(): Promise<void> {
    // Prevent concurrent executions
    if (this.isRunning) {
      console.log('⏭️ Skipping payroll processor run - previous run still in progress');
      return;
    }

    this.isRunning = true;

    try {
      console.log('🔄 Processing due payroll schedules...');
      await payrollService.processDueSchedules();
      console.log('✅ Payroll processor run completed');
    } catch (error) {
      console.error('❌ Error processing payroll schedules:', error);
    } finally {
      this.isRunning = false;
    }
  }

  /**
   * Get job status
   */
  getStatus(): {
    isRunning: boolean;
    isActive: boolean;
    checkInterval: number;
  } {
    return {
      isRunning: this.isRunning,
      isActive: this.intervalId !== null,
      checkInterval: this.CHECK_INTERVAL,
    };
  }
}

// Export singleton instance
export const payrollProcessorJob = new PayrollProcessorJob();
