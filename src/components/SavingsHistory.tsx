import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { History, Trash2, Edit, Calendar, Coins } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

interface Saving {
  id: string;
  amount: number;
  note?: string;
  date: string;
}

interface SavingsHistoryProps {
  refreshTrigger: number;
}

const SavingsHistory = ({ refreshTrigger }: SavingsHistoryProps) => {
  const [savings, setSavings] = useState<Saving[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchSavings = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('savings')
        .select('id, amount, note, date')
        .eq('user_id', user.id)
        .order('date', { ascending: false });

      if (error) throw error;
      setSavings(data || []);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Gagal memuat riwayat tabungan",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavings();
  }, [user, refreshTrigger]);

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('savings')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Tabungan dihapus",
        description: "Data tabungan berhasil dihapus",
      });

      fetchSavings();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    }
  };

  const totalSavings = savings.reduce((sum, saving) => sum + saving.amount, 0);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Riwayat Tabungan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-muted animate-pulse rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="h-5 w-5" />
          Riwayat Tabungan
        </CardTitle>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Coins className="h-4 w-4" />
          Total: Rp {new Intl.NumberFormat('id-ID').format(totalSavings)}
        </div>
      </CardHeader>
      <CardContent>
        {savings.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <History className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>Belum ada riwayat tabungan</p>
            <p className="text-sm">Mulai menabung untuk melihat riwayat di sini</p>
          </div>
        ) : (
          <div className="space-y-2">
            {savings.map((saving) => (
              <div key={saving.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <div className="flex flex-col">
                      <span className="font-semibold text-lg">
                        Rp {new Intl.NumberFormat('id-ID').format(saving.amount)}
                      </span>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {format(new Date(saving.date), 'dd MMMM yyyy', { locale: id })}
                      </div>
                    </div>
                  </div>
                  {saving.note && (
                    <p className="text-sm text-muted-foreground mt-1">{saving.note}</p>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(saving.id)}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SavingsHistory;