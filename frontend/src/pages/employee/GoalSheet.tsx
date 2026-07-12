// src/pages/employee/GoalSheet.tsx
import { useState } from 'react';
import { Plus, Pencil, Trash2, Send, Lock } from 'lucide-react';
import { useMyGoals, useActiveCycle, useCreateGoal, useUpdateGoal, useDeleteGoal, useSubmitGoals } from '@/hooks/useGoals';
import { GoalCard } from '@/components/shared/GoalCard';
import { GoalStatusBadge } from '@/components/shared/StatusBadge';
import { PageLoader } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { UOM_LABELS } from '@/lib/utils';
import type { Goal, UomType } from '@/types';
import { useAuthStore } from '@/store/authStore';

const THRUST_AREAS = ['Revenue Growth', 'Customer Satisfaction', 'Safety & Compliance', 'Product Delivery', 'Team Development', 'Process Excellence', 'Innovation', 'Cost Optimisation'];

interface GoalForm {
  thrustArea: string;
  title: string;
  description: string;
  uomType: UomType;
  targetValue: string;
  targetDate: string;
  weightage: string;
}

const EMPTY_FORM: GoalForm = { thrustArea: '', title: '', description: '', uomType: 'MIN', targetValue: '', targetDate: '', weightage: '' };

export function GoalSheetPage() {
  const { user } = useAuthStore();
  const { data: cycle } = useActiveCycle();
  const { data: goals, isLoading } = useMyGoals(cycle?.id);
  const createGoal = useCreateGoal();
  const updateGoal = useUpdateGoal();
  const deleteGoal = useDeleteGoal();
  const submitGoals = useSubmitGoals();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editGoal, setEditGoal] = useState<Goal | null>(null);
  const [form, setForm] = useState<GoalForm>(EMPTY_FORM);
  const [submitError, setSubmitError] = useState('');

  const openAdd = () => { setEditGoal(null); setForm(EMPTY_FORM); setDialogOpen(true); };
  const openEdit = (g: Goal) => {
    setEditGoal(g);
    setForm({
      thrustArea: g.thrustArea, title: g.title, description: g.description ?? '',
      uomType: g.uomType, targetValue: String(g.targetValue),
      targetDate: g.targetDate ? g.targetDate.slice(0, 10) : '',
      weightage: String(g.weightage),
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    const payload = {
      cycleId: cycle!.id,
      thrustArea: form.thrustArea,
      title: form.title,
      description: form.description,
      uomType: form.uomType,
      targetValue: Number(form.targetValue),
      targetDate: form.targetDate ? new Date(form.targetDate).toISOString() : undefined,
      weightage: Number(form.weightage),
    };
    try {
      if (editGoal) {
        await updateGoal.mutateAsync({ id: editGoal.id, ...payload });
      } else {
        await createGoal.mutateAsync(payload);
      }
      setDialogOpen(false);
    } catch (err: unknown) {
      alert((err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Error saving goal');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this goal?')) return;
    await deleteGoal.mutateAsync(id);
  };

  const handleSubmit = async () => {
    setSubmitError('');
    const totalWeight = goals?.reduce((s, g) => s + g.weightage, 0) ?? 0;
    if (totalWeight !== 100) {
      setSubmitError(`Total weightage must be exactly 100%. Currently: ${totalWeight}%`);
      return;
    }
    try {
      await submitGoals.mutateAsync(cycle!.id);
    } catch (err: unknown) {
      setSubmitError((err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Submit failed');
    }
  };

  if (isLoading) return <PageLoader />;

  const draftGoals = goals?.filter((g) => g.status === 'DRAFT') ?? [];
  const submittedGoals = goals?.filter((g) => g.status !== 'DRAFT') ?? [];
  const totalWeight = goals?.reduce((s, g) => s + g.weightage, 0) ?? 0;
  const canSubmit = draftGoals.length > 0 && totalWeight === 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">My Goal Sheet</h1>
          <p className="text-sm text-gray-500">{cycle?.name ?? 'No active cycle'} · {user?.name}</p>
        </div>
        <div className="flex gap-2">
          {draftGoals.length > 0 && (
            <Button
              onClick={handleSubmit}
              isLoading={submitGoals.isPending}
              disabled={!canSubmit}
              className="gap-1.5"
            >
              <Send className="w-4 h-4" />
              Submit for Approval
            </Button>
          )}
          <Button variant="outline" onClick={openAdd} className="gap-1.5" disabled={!cycle}>
            <Plus className="w-4 h-4" /> Add Goal
          </Button>
        </div>
      </div>

      {/* Weightage bar */}
      <div className={`rounded-xl border p-4 ${totalWeight === 100 ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'}`}>
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-semibold text-gray-700">Total Weightage</span>
          <span className={`text-sm font-bold ${totalWeight === 100 ? 'text-green-700' : 'text-yellow-700'}`}>
            {totalWeight}% / 100%
          </span>
        </div>
        <div className="h-2 bg-white rounded-full overflow-hidden border border-gray-200">
          <div
            className={`h-full rounded-full transition-all ${totalWeight === 100 ? 'bg-green-500' : totalWeight > 100 ? 'bg-red-500' : 'bg-yellow-400'}`}
            style={{ width: `${Math.min(totalWeight, 100)}%` }}
          />
        </div>
        {submitError && <p className="text-xs text-red-600 mt-2">{submitError}</p>}
      </div>

      {/* Draft goals */}
      {draftGoals.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-gray-400 inline-block" /> Draft Goals ({draftGoals.length})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {draftGoals.map((g) => (
              <GoalCard
                key={g.id}
                goal={g}
                actions={
                  <>
                    <button onClick={() => openEdit(g)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-blue-600 transition-colors">
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
                    <button onClick={() => handleDelete(g.id)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-600 transition-colors">
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </>
                }
              />
            ))}
          </div>
        </div>
      )}

      {/* Submitted / locked goals */}
      {submittedGoals.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-gray-400" /> Submitted / Locked Goals ({submittedGoals.length})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {submittedGoals.map((g) => <GoalCard key={g.id} goal={g} />)}
          </div>
        </div>
      )}

      {!goals?.length && (
        <EmptyState
          icon={Plus}
          title="No goals added yet"
          description="Add your first goal for this cycle. Minimum 10% weightage per goal, total must equal 100%."
          action={<Button onClick={openAdd} disabled={!cycle}>Add First Goal</Button>}
        />
      )}

      {/* Add / Edit Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={editGoal ? 'Edit Goal' : 'Add New Goal'}
        description="Fill in the goal details below. Weightage minimum is 10%."
        className="max-w-xl mx-4"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label className="mb-1 block">Thrust Area *</Label>
              <Select
                value={form.thrustArea}
                onChange={(e) => setForm({ ...form, thrustArea: e.target.value })}
                options={THRUST_AREAS.map((t) => ({ value: t, label: t }))}
                placeholder="Select thrust area"
                required
              />
            </div>
            <div className="col-span-2">
              <Label className="mb-1 block">Goal Title *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Increase Q3 Sales Revenue" required />
            </div>
            <div className="col-span-2">
              <Label className="mb-1 block">Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe what success looks like..." rows={3} />
            </div>
            <div>
              <Label className="mb-1 block">Unit of Measure *</Label>
              <Select
                value={form.uomType}
                onChange={(e) => setForm({ ...form, uomType: e.target.value as UomType })}
                options={Object.entries(UOM_LABELS).map(([v, l]) => ({ value: v, label: l }))}
              />
            </div>
            <div>
              <Label className="mb-1 block">
                {form.uomType === 'TIMELINE' ? 'Target Date *' : 'Target Value *'}
              </Label>
              {form.uomType === 'TIMELINE' ? (
                <Input type="date" value={form.targetDate} onChange={(e) => setForm({ ...form, targetDate: e.target.value })} />
              ) : (
                <Input type="number" value={form.targetValue} onChange={(e) => setForm({ ...form, targetValue: e.target.value })} placeholder="e.g. 5000000" />
              )}
            </div>
            <div>
              <Label className="mb-1 block">Weightage (%) *</Label>
              <Input type="number" min={10} max={100} value={form.weightage} onChange={(e) => setForm({ ...form, weightage: e.target.value })} placeholder="e.g. 30" />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} isLoading={createGoal.isPending || updateGoal.isPending}>
              {editGoal ? 'Save Changes' : 'Add Goal'}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
