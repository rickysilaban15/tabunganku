import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Target, Plus, Edit, Trash2, Trophy } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

interface SavingsTargetData {
  id: string;
  goal_amount: number;
  description?: string;
  created_at: string;
}

interface SavingsTargetProps {
  refreshTrigger: number;
  totalSavings: number;
}

const SavingsTarget = ({ refreshTrigger, totalSavings }: SavingsTargetProps) => {
  const [targets, setTargets] = useState<SavingsTargetData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [goalAmount, setGoalAmount] = useState('');
  const [description, setDescription] = useState('');
  const [editingTarget, setEditingTarget] = useState<SavingsTargetData | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchTargets = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('targets')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTargets(data || []);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Gagal memuat target tabungan",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTargets();
  }, [user, refreshTrigger]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      const targetData = {
        user_id: user.id,
        goal_amount: parseFloat(goalAmount),
        description: description.trim() || null,
      };

      let error;
      if (editingTarget) {
        ({ error } = await supabase
          .from('targets')
          .update(targetData)
          .eq('id', editingTarget.id));
      } else {
        ({ error } = await supabase
          .from('targets')
          .insert(targetData));
      }

      if (error) throw error;

      toast({
        title: editingTarget ? "Target diperbarui!" : "Target berhasil dibuat!",
        description: `Target tabungan Rp ${new Intl.NumberFormat('id-ID').format(parseFloat(goalAmount))} telah ${editingTarget ? 'diperbarui' : 'ditambahkan'}.`,
      });

      setGoalAmount('');
      setDescription('');
      setEditingTarget(null);
      setIsDialogOpen(false);
      fetchTargets();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    }
  };

  const handleEdit = (target: SavingsTargetData) => {
    setEditingTarget(target);
    setGoalAmount(target.goal_amount.toString());
    setDescription(target.description || '');
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('targets')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Target dihapus",
        description: "Target tabungan berhasil dihapus",
      });

      fetchTargets();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    }
  };

  const formatRupiah = (value: string) => {
    const numericValue = value.replace(/\D/g, '');
    return new Intl.NumberFormat('id-ID').format(parseInt(numericValue) || 0);
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    setGoalAmount(value);
  };

  const resetDialog = () => {
    setGoalAmount('');
    setDescription('');
    setEditingTarget(null);
    setIsDialogOpen(false);
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Target Tabungan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="h-16 bg-muted animate-pulse rounded" />
            <div className="h-4 bg-muted animate-pulse rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Target Tabungan
        </CardTitle>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" onClick={resetDialog}>
              <Plus className="h-4 w-4 mr-1" />
              Tambah Target
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingTarget ? 'Edit Target Tabungan' : 'Tambah Target Tabungan'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="goal-amount">Jumlah Target</Label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-muted-foreground">Rp</span>
                  <Input
                    id="goal-amount"
                    placeholder="0"
                    value={formatRupiah(goalAmount)}
                    onChange={handleAmountChange}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="target-description">Deskripsi Target</Label>
                <Textarea
                  id="target-description"
                  placeholder="Untuk apa tabungan ini? (misal: Laptop baru, Liburan, dll.)"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="flex-1">
                  {editingTarget ? 'Perbarui Target' : 'Simpan Target'}
                </Button>
                <Button type="button" variant="outline" onClick={resetDialog}>
                  Batal
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {targets.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Target className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>Belum ada target tabungan</p>
            <p className="text-sm">Buat target untuk memotivasi diri Anda menabung</p>
          </div>
        ) : (
          <div className="space-y-4">
            {targets.map((target) => {
              const progress = Math.min((totalSavings / target.goal_amount) * 100, 100);
              const isCompleted = progress >= 100;
              
              return (
                <div key={target.id} className="space-y-3 p-4 border rounded-lg">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        {isCompleted && <Trophy className="h-4 w-4 text-yellow-500" />}
                        <h4 className="font-semibold">
                          Target: Rp {new Intl.NumberFormat('id-ID').format(target.goal_amount)}
                        </h4>
                      </div>
                      {target.description && (
                        <p className="text-sm text-muted-foreground mt-1">{target.description}</p>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(target)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(target.id)}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progres: {progress.toFixed(1)}%</span>
                      <span>
                        Rp {new Intl.NumberFormat('id-ID').format(totalSavings)} / 
                        Rp {new Intl.NumberFormat('id-ID').format(target.goal_amount)}
                      </span>
                    </div>
                    <Progress 
                      value={progress} 
                      className={`h-2 ${isCompleted ? 'bg-success/20' : ''}`}
                    />
                    {isCompleted && (
                      <p className="text-sm text-success font-medium">
                        🎉 Selamat! Target tercapai!
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SavingsTarget;