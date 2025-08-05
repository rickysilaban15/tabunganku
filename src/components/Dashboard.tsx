import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Wallet, TrendingUp, Target, DollarSign, LogOut, Calendar } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import SavingsForm from './SavingsForm';
import SavingsHistory from './SavingsHistory';
import SavingsChart from './SavingsChart';
import SavingsTarget from './SavingsTarget';
import NotesSection from './NotesSection';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

const Dashboard = () => {
  const { user, signOut } = useAuth();
  const [totalSavings, setTotalSavings] = useState(0);
  const [monthlyGrowth, setMonthlyGrowth] = useState(0);
  const [savingsCount, setSavingsCount] = useState(0);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchDashboardStats = async () => {
    if (!user) return;

    try {
      // Get total savings
      const { data: savings, error } = await supabase
        .from('savings')
        .select('amount, date')
        .eq('user_id', user.id);

      if (error) throw error;

      const total = savings?.reduce((sum, saving) => sum + saving.amount, 0) || 0;
      setTotalSavings(total);
      setSavingsCount(savings?.length || 0);

      // Calculate monthly growth
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
      const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

      const currentMonthSavings = savings?.filter(saving => {
        const savingDate = new Date(saving.date);
        return savingDate.getMonth() === currentMonth && savingDate.getFullYear() === currentYear;
      }).reduce((sum, saving) => sum + saving.amount, 0) || 0;

      const lastMonthSavings = savings?.filter(saving => {
        const savingDate = new Date(saving.date);
        return savingDate.getMonth() === lastMonth && savingDate.getFullYear() === lastMonthYear;
      }).reduce((sum, saving) => sum + saving.amount, 0) || 0;

      const growth = lastMonthSavings > 0 
        ? ((currentMonthSavings - lastMonthSavings) / lastMonthSavings) * 100
        : currentMonthSavings > 0 ? 100 : 0;

      setMonthlyGrowth(growth);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, [user, refreshTrigger]);

  const handleSavingAdded = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const handleSignOut = async () => {
    await signOut();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/10">
        <div className="container mx-auto p-4">
          <div className="animate-pulse space-y-4">
            <div className="h-16 bg-muted rounded" />
            <div className="grid gap-4 md:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-muted rounded" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/10">
      <div className="container mx-auto p-4 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Wallet className="h-8 w-8 text-primary" />
              </div>
              TabunganKu
            </h1>
            <p className="text-muted-foreground mt-1">
              Selamat datang kembali, {user?.email}
            </p>
            <p className="text-sm text-muted-foreground">
              {format(new Date(), 'EEEE, dd MMMM yyyy', { locale: id })}
            </p>
          </div>
          <Button variant="outline" onClick={handleSignOut}>
            <LogOut className="h-4 w-4 mr-2" />
            Keluar
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Tabungan</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                Rp {new Intl.NumberFormat('id-ID').format(totalSavings)}
              </div>
              <p className="text-xs text-muted-foreground">
                Dana yang telah terkumpul
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pertumbuhan Bulan Ini</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {monthlyGrowth >= 0 ? '+' : ''}{monthlyGrowth.toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground">
                Dibanding bulan lalu
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Jumlah Transaksi</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{savingsCount}</div>
              <p className="text-xs text-muted-foreground">
                Total pencatatan tabungan
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Rata-rata per Transaksi</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                Rp {new Intl.NumberFormat('id-ID').format(savingsCount > 0 ? totalSavings / savingsCount : 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                Nilai rata-rata menabung
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <SavingsChart refreshTrigger={refreshTrigger} />

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            <SavingsForm onSavingAdded={handleSavingAdded} />
            <SavingsHistory refreshTrigger={refreshTrigger} />
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <SavingsTarget refreshTrigger={refreshTrigger} totalSavings={totalSavings} />
            <NotesSection refreshTrigger={refreshTrigger} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;