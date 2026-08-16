<<<<<<< HEAD
import React, { useState, useEffect } from 'react';
import { Workout, ExerciseItem, UserProfile } from '../../type';
import { EXERCISE_CATALOG } from '../../data/exerciseCatalog';
import { X, Check, Plus, Trash2, Save, Dumbbell, Flame, BookOpen, Clock } from 'lucide-react';

interface EditWorkoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  workout: Workout;
  onSave: (updatedWorkout: Workout) => void;
  userProfile?: UserProfile;
}

export const EditWorkoutModal: React.FC<EditWorkoutModalProps> = ({
  isOpen,
  onClose,
  workout,
  onSave,
  userProfile,
}) => {
  const [title, setTitle] = useState(workout?.title || '');
  const [category, setCategory] = useState<Workout['category']>(workout?.category || 'Lower Power');
  const [durationMinutes, setDurationMinutes] = useState<number | string>(workout?.durationMinutes ?? 45);
  const [notes, setNotes] = useState(workout?.notes || '');
  const [completed, setCompleted] = useState(Boolean(workout?.completed));
  const [exercises, setExercises] = useState<ExerciseItem[]>(workout?.exercises || []);
  const [showCatalog, setShowCatalog] = useState(false);

  const [warmupSteps, setWarmupSteps] = useState<string[]>(
    workout?.warmupSteps && workout.warmupSteps.length > 0
      ? workout.warmupSteps
      : ['Dynamic ankle pogos (2x10)', 'Hip flexor mobility flow (5 min)', 'Glute & hamstring activation']
  );
  const [newWarmupStep, setNewWarmupStep] = useState('');

  const [newExName, setNewExName] = useState('');
  const [newExSets, setNewExSets] = useState<number | string>(3);
  const [newExReps, setNewExReps] = useState('4 reps');
  const [newExWeight, setNewExWeight] = useState('');

  // Re-sync local form state whenever workout prop updates or modal opens
  useEffect(() => {
    if (workout && isOpen) {
      setTitle(workout.title || '');
      setCategory(workout.category || 'Lower Power');
      setDurationMinutes(workout.durationMinutes ?? 45);
      setNotes(workout.notes || '');
      setCompleted(Boolean(workout.completed));
      setExercises(workout.exercises ? [...workout.exercises] : []);
      setWarmupSteps(
        workout.warmupSteps && workout.warmupSteps.length > 0
          ? [...workout.warmupSteps]
          : ['Dynamic ankle pogos (2x10)', 'Hip flexor mobility flow (5 min)', 'Glute & hamstring activation']
      );
      setNewWarmupStep('');
      setNewExName('');
      setNewExSets(3);
      setNewExReps('4 reps');
      setNewExWeight('');
      setShowCatalog(false);
    }
  }, [workout, isOpen]);

  if (!isOpen || !workout) return null;

  const presetWarmups = [
    '5 min light jump rope',
    'Ankle pogos (2x15)',
    'Hip flexor dynamic mobility',
    'High knees & butt kicks (2x20m)',
    'Band leg swings (10/side)',
    'Glute bridge holds (3x20s)',
  ];

  const addWarmupStep = (stepText?: string) => {
    const textToAdd = (stepText || newWarmupStep).trim();
    if (!textToAdd) return;
    setWarmupSteps((prev) => [...prev, textToAdd]);
    if (!stepText) setNewWarmupStep('');
  };

  const removeWarmupStep = (index: number) => {
    setWarmupSteps((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleExercise = (id: string) => {
    setExercises((prev) =>
      prev.map((ex) => (ex.id === id ? { ...ex, completed: !ex.completed } : ex))
    );
  };

  const removeExercise = (id: string) => {
    setExercises((prev) => prev.filter((ex) => ex.id !== id));
  };

  const addExercise = () => {
    if (!newExName.trim()) return;
    const item: ExerciseItem = {
      id: 'ex-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      name: newExName.trim(),
      sets: Number(newExSets) || 3,
      reps: newExReps.trim() || '4 reps',
      weight: newExWeight.trim() || undefined,
      completed: false,
    };
    setExercises((prev) => [...prev, item]);
    setNewExName('');
    setNewExWeight('');
  };

  const addExerciseFromCatalog = (catEx: typeof EXERCISE_CATALOG[0]) => {
    const item: ExerciseItem = {
      id: 'ex-cat-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      name: catEx.name,
      sets: catEx.defSets,
      reps: catEx.defReps,
      procedure: catEx.procedure,
      proTip: catEx.proTip,
      completed: false,
    };
    setExercises((prev) => [...prev, item]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: Workout = {
      ...workout,
      title: (title || '').trim() || 'Custom Workout',
      category: category || 'Lower Power',
      durationMinutes: Math.max(0, Number(durationMinutes) || 45),
      notes: (notes || '').trim(),
      completed: Boolean(completed),
      exercises: exercises || [],
      warmupSteps: warmupSteps || [],
    };
    onSave(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-neutral-950 border border-neutral-800 w-full max-w-md rounded-2xl p-5 shadow-2xl relative text-white max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-900 sticky top-0 bg-neutral-950 z-10">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-white text-black flex items-center justify-center font-bold">
              <Dumbbell className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-base font-bold font-display uppercase tracking-wider">Edit Session</h2>
              <p className="text-[11px] text-neutral-400 font-mono">{workout.date}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Title & Category */}
          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
              Workout Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Peak Force & Depth Jumps"
              className="w-full bg-black border border-neutral-800 rounded-xl px-3 py-2.5 text-sm font-semibold text-white focus:outline-none focus:border-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Workout['category'])}
                className="w-full bg-black border border-neutral-800 rounded-xl px-2.5 py-2.5 text-xs text-white focus:outline-none focus:border-white"
              >
                <option value="Lower Power">Lower Power</option>
                <option value="Plyometrics">Plyometrics</option>
                <option value="Core & Mobility">Core & Mobility</option>
                <option value="Rest & Recovery">Rest & Recovery</option>
                <option value="Jump Testing">Jump Testing</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
                Duration (mins)
              </label>
              <input
                type="number"
                min="0"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full bg-black border border-neutral-800 rounded-xl px-3 py-2.5 text-xs font-mono text-white focus:outline-none focus:border-white"
              />
            </div>
          </div>

          {/* Workout Completion Toggle */}
          <button
            type="button"
            onClick={() => setCompleted(!completed)}
            className={`w-full p-3 rounded-xl border flex items-center justify-between text-xs font-bold transition-all cursor-pointer ${
              completed
                ? 'bg-white text-black border-white'
                : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:border-neutral-700'
            }`}
          >
            <span>Workout Status</span>
            <span className="flex items-center gap-1.5 font-mono">
              {completed ? 'COMPLETED ✓' : 'IN PROGRESS'}
            </span>
          </button>

          {/* Pre-Workout Warmup Routine Section */}
          <div className="bg-neutral-900/90 border border-neutral-800 rounded-xl p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-white">
                <Flame className="w-4 h-4 text-white fill-white" />
                <span className="text-xs font-bold font-display uppercase tracking-wider">
                  Pre-Workout Warmup Routine
                </span>
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-black text-neutral-300 border border-neutral-800">
                {warmupSteps.length} STEPS
              </span>
            </div>

            <p className="text-[11px] text-neutral-400 leading-tight">
              Specify potentiation & CNS activation steps before max effort jumps.
            </p>

            {/* Current Warmup Steps List */}
            {warmupSteps.length > 0 ? (
              <div className="space-y-1.5">
                {warmupSteps.map((step, idx) => (
                  <div
                    key={idx}
                    className="bg-black border border-neutral-850 rounded-lg px-2.5 py-1.5 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className="w-4 h-4 rounded-full bg-neutral-850 text-white font-mono text-[9px] font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="text-xs text-neutral-200 font-medium truncate">
                        {step}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeWarmupStep(idx)}
                      className="text-neutral-500 hover:text-white p-1 cursor-pointer"
                      title="Remove Warmup Step"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-neutral-500 italic text-center py-1">
                No warmup steps specified. Add steps below!
              </p>
            )}

            {/* Add Custom Warmup Step */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                placeholder="Add warmup step (e.g. 5 min jump rope)..."
                value={newWarmupStep}
                onChange={(e) => setNewWarmupStep(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addWarmupStep();
                  }
                }}
                className="flex-1 bg-black border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-white"
              />
              <button
                type="button"
                onClick={() => addWarmupStep()}
                className="bg-white text-black hover:bg-neutral-200 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Add Step</span>
              </button>
            </div>

            {/* Preset Warmup Chips */}
            <div className="pt-1">
              <span className="text-[10px] font-mono text-neutral-400 block mb-1.5 uppercase">
                Quick Preset Protocols
              </span>
              <div className="flex flex-wrap gap-1">
                {presetWarmups.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => addWarmupStep(preset)}
                    className="text-[10px] font-mono bg-black hover:bg-neutral-800 text-neutral-300 hover:text-white px-2 py-1 rounded-md border border-neutral-800 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-2.5 h-2.5 text-neutral-400" />
                    <span>{preset}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Exercise Items Checklist */}
          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-2">
              Exercise Checklist ({exercises.length})
            </label>
            <div className="space-y-2">
              {exercises.map((ex) => (
                <div
                  key={ex.id}
                  className="bg-black border border-neutral-850 rounded-xl p-2.5 flex items-center justify-between gap-2"
                >
                  <div
                    onClick={() => toggleExercise(ex.id)}
                    className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0"
                  >
                    <div
                      className={`w-5 h-5 rounded border flex items-center justify-center transition-colors shrink-0 ${
                        ex.completed ? 'bg-white border-white text-black' : 'border-neutral-700 bg-neutral-950'
                      }`}
                    >
                      {ex.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span
                        className={`text-xs block font-medium truncate ${
                          ex.completed ? 'line-through text-neutral-500' : 'text-white'
                        }`}
                      >
                        {ex.name}
                      </span>
                      <span className="text-[10px] text-neutral-400 font-mono">
                        {ex.sets} sets × {ex.reps} {ex.weight ? `(${ex.weight})` : ''}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeExercise(ex.id)}
                    className="text-neutral-500 hover:text-white p-1 cursor-pointer"
                    title="Remove Exercise"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Quick Add Exercise */}
            <div className="mt-3 bg-neutral-900 border border-neutral-800 rounded-xl p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-neutral-300 uppercase tracking-wider block">
                  Add Exercise or From Catalog
                </span>
                <button
                  type="button"
                  onClick={() => setShowCatalog(!showCatalog)}
                  className="text-[10px] font-mono text-neutral-300 hover:text-white bg-black px-2 py-1 rounded border border-neutral-800 flex items-center gap-1 cursor-pointer"
                >
                  <BookOpen className="w-3 h-3" />
                  <span>{showCatalog ? 'Hide Catalog' : 'Browse Catalog'}</span>
                </button>
              </div>

              {/* Collapsible Catalog Selector */}
              {showCatalog && (
                <div className="bg-black border border-neutral-800 rounded-xl p-2.5 space-y-2 max-h-48 overflow-y-auto pr-1">
                  <span className="text-[10px] font-mono text-neutral-400 block uppercase">
                    Select protocol to add to today's workout:
                  </span>
                  {EXERCISE_CATALOG.slice(0, 10).map((catEx) => (
                    <div
                      key={catEx.id}
                      className="bg-neutral-950 border border-neutral-850 rounded-lg p-2 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-xs font-bold text-white block">{catEx.name}</span>
                          <span className="text-[10px] text-neutral-400 font-mono">
                            {catEx.defSets} sets × {catEx.defReps} • {catEx.category}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => addExerciseFromCatalog(catEx)}
                          className="bg-white text-black hover:bg-neutral-200 text-[10px] font-bold px-2 py-1 rounded flex items-center gap-0.5 cursor-pointer"
                        >
                          <Plus className="w-2.5 h-2.5" />
                          <span>Add</span>
                        </button>
                      </div>

                      {catEx.procedure && (
                        <p className="text-[10px] text-neutral-400 border-t border-neutral-900 pt-1 mt-1 leading-snug">
                          <strong className="text-neutral-300">Procedure:</strong> {catEx.procedure}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <input
                type="text"
                placeholder="Exercise name (e.g. Box Jumps)"
                value={newExName}
                onChange={(e) => setNewExName(e.target.value)}
                className="w-full bg-black border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-white"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  min="1"
                  placeholder="Sets"
                  value={newExSets}
                  onChange={(e) => setNewExSets(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-black border border-neutral-800 rounded-lg px-2 py-1 text-xs text-white font-mono"
                />
                <input
                  type="text"
                  placeholder="Reps (e.g. 4 reps)"
                  value={newExReps}
                  onChange={(e) => setNewExReps(e.target.value)}
                  className="w-full bg-black border border-neutral-800 rounded-lg px-2 py-1 text-xs text-white"
                />
                <input
                  type="text"
                  placeholder="Load (opt)"
                  value={newExWeight}
                  onChange={(e) => setNewExWeight(e.target.value)}
                  className="w-full bg-black border border-neutral-800 rounded-lg px-2 py-1 text-xs text-white font-mono"
                />
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={addExercise}
                  className="bg-white text-black hover:bg-neutral-200 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Add Exercise</span>
                </button>
              </div>
            </div>
          </div>

          {/* Workout Notes */}
          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
              Workout Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notes about today's workout, RPE, or soreness..."
              className="w-full bg-black border border-neutral-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-white resize-none"
            />
          </div>

          {/* Action buttons */}
          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-neutral-800 bg-neutral-900 text-xs font-semibold text-neutral-300 hover:border-neutral-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-white text-black text-xs font-bold hover:bg-neutral-200 transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4 stroke-[2.5]" />
              <span>Save Session</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
=======
import React, { useState, useEffect } from 'react';
import { Workout, ExerciseItem, UserProfile } from '../../type';
import { EXERCISE_CATALOG } from '../../data/exerciseCatalog';
import { X, Check, Plus, Trash2, Save, Dumbbell, Flame, BookOpen, Clock } from 'lucide-react';

interface EditWorkoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  workout: Workout;
  onSave: (updatedWorkout: Workout) => void;
  userProfile?: UserProfile;
}

export const EditWorkoutModal: React.FC<EditWorkoutModalProps> = ({
  isOpen,
  onClose,
  workout,
  onSave,
  userProfile,
}) => {
  const [title, setTitle] = useState(workout?.title || '');
  const [category, setCategory] = useState<Workout['category']>(workout?.category || 'Lower Power');
  const [durationMinutes, setDurationMinutes] = useState<number | string>(workout?.durationMinutes ?? 45);
  const [notes, setNotes] = useState(workout?.notes || '');
  const [completed, setCompleted] = useState(Boolean(workout?.completed));
  const [exercises, setExercises] = useState<ExerciseItem[]>(workout?.exercises || []);
  const [showCatalog, setShowCatalog] = useState(false);

  const [warmupSteps, setWarmupSteps] = useState<string[]>(
    workout?.warmupSteps && workout.warmupSteps.length > 0
      ? workout.warmupSteps
      : ['Dynamic ankle pogos (2x10)', 'Hip flexor mobility flow (5 min)', 'Glute & hamstring activation']
  );
  const [newWarmupStep, setNewWarmupStep] = useState('');

  const [newExName, setNewExName] = useState('');
  const [newExSets, setNewExSets] = useState<number | string>(3);
  const [newExReps, setNewExReps] = useState('4 reps');
  const [newExWeight, setNewExWeight] = useState('');

  // Re-sync local form state whenever workout prop updates or modal opens
  useEffect(() => {
    if (workout && isOpen) {
      setTitle(workout.title || '');
      setCategory(workout.category || 'Lower Power');
      setDurationMinutes(workout.durationMinutes ?? 45);
      setNotes(workout.notes || '');
      setCompleted(Boolean(workout.completed));
      setExercises(workout.exercises ? [...workout.exercises] : []);
      setWarmupSteps(
        workout.warmupSteps && workout.warmupSteps.length > 0
          ? [...workout.warmupSteps]
          : ['Dynamic ankle pogos (2x10)', 'Hip flexor mobility flow (5 min)', 'Glute & hamstring activation']
      );
      setNewWarmupStep('');
      setNewExName('');
      setNewExSets(3);
      setNewExReps('4 reps');
      setNewExWeight('');
      setShowCatalog(false);
    }
  }, [workout, isOpen]);

  if (!isOpen || !workout) return null;

  const presetWarmups = [
    '5 min light jump rope',
    'Ankle pogos (2x15)',
    'Hip flexor dynamic mobility',
    'High knees & butt kicks (2x20m)',
    'Band leg swings (10/side)',
    'Glute bridge holds (3x20s)',
  ];

  const addWarmupStep = (stepText?: string) => {
    const textToAdd = (stepText || newWarmupStep).trim();
    if (!textToAdd) return;
    setWarmupSteps((prev) => [...prev, textToAdd]);
    if (!stepText) setNewWarmupStep('');
  };

  const removeWarmupStep = (index: number) => {
    setWarmupSteps((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleExercise = (id: string) => {
    setExercises((prev) =>
      prev.map((ex) => (ex.id === id ? { ...ex, completed: !ex.completed } : ex))
    );
  };

  const removeExercise = (id: string) => {
    setExercises((prev) => prev.filter((ex) => ex.id !== id));
  };

  const addExercise = () => {
    if (!newExName.trim()) return;
    const item: ExerciseItem = {
      id: 'ex-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      name: newExName.trim(),
      sets: Number(newExSets) || 3,
      reps: newExReps.trim() || '4 reps',
      weight: newExWeight.trim() || undefined,
      completed: false,
    };
    setExercises((prev) => [...prev, item]);
    setNewExName('');
    setNewExWeight('');
  };

  const addExerciseFromCatalog = (catEx: typeof EXERCISE_CATALOG[0]) => {
    const item: ExerciseItem = {
      id: 'ex-cat-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      name: catEx.name,
      sets: catEx.defSets,
      reps: catEx.defReps,
      procedure: catEx.procedure,
      proTip: catEx.proTip,
      completed: false,
    };
    setExercises((prev) => [...prev, item]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: Workout = {
      ...workout,
      title: (title || '').trim() || 'Custom Workout',
      category: category || 'Lower Power',
      durationMinutes: Math.max(0, Number(durationMinutes) || 45),
      notes: (notes || '').trim(),
      completed: Boolean(completed),
      exercises: exercises || [],
      warmupSteps: warmupSteps || [],
    };
    onSave(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-neutral-950 border border-neutral-800 w-full max-w-md rounded-2xl p-5 shadow-2xl relative text-white max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-900 sticky top-0 bg-neutral-950 z-10">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-white text-black flex items-center justify-center font-bold">
              <Dumbbell className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-base font-bold font-display uppercase tracking-wider">Edit Session</h2>
              <p className="text-[11px] text-neutral-400 font-mono">{workout.date}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Title & Category */}
          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
              Workout Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Peak Force & Depth Jumps"
              className="w-full bg-black border border-neutral-800 rounded-xl px-3 py-2.5 text-sm font-semibold text-white focus:outline-none focus:border-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Workout['category'])}
                className="w-full bg-black border border-neutral-800 rounded-xl px-2.5 py-2.5 text-xs text-white focus:outline-none focus:border-white"
              >
                <option value="Lower Power">Lower Power</option>
                <option value="Plyometrics">Plyometrics</option>
                <option value="Core & Mobility">Core & Mobility</option>
                <option value="Rest & Recovery">Rest & Recovery</option>
                <option value="Jump Testing">Jump Testing</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
                Duration (mins)
              </label>
              <input
                type="number"
                min="0"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full bg-black border border-neutral-800 rounded-xl px-3 py-2.5 text-xs font-mono text-white focus:outline-none focus:border-white"
              />
            </div>
          </div>

          {/* Workout Completion Toggle */}
          <button
            type="button"
            onClick={() => setCompleted(!completed)}
            className={`w-full p-3 rounded-xl border flex items-center justify-between text-xs font-bold transition-all cursor-pointer ${
              completed
                ? 'bg-white text-black border-white'
                : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:border-neutral-700'
            }`}
          >
            <span>Workout Status</span>
            <span className="flex items-center gap-1.5 font-mono">
              {completed ? 'COMPLETED ✓' : 'IN PROGRESS'}
            </span>
          </button>

          {/* Pre-Workout Warmup Routine Section */}
          <div className="bg-neutral-900/90 border border-neutral-800 rounded-xl p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-white">
                <Flame className="w-4 h-4 text-white fill-white" />
                <span className="text-xs font-bold font-display uppercase tracking-wider">
                  Pre-Workout Warmup Routine
                </span>
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-black text-neutral-300 border border-neutral-800">
                {warmupSteps.length} STEPS
              </span>
            </div>

            <p className="text-[11px] text-neutral-400 leading-tight">
              Specify potentiation & CNS activation steps before max effort jumps.
            </p>

            {/* Current Warmup Steps List */}
            {warmupSteps.length > 0 ? (
              <div className="space-y-1.5">
                {warmupSteps.map((step, idx) => (
                  <div
                    key={idx}
                    className="bg-black border border-neutral-850 rounded-lg px-2.5 py-1.5 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className="w-4 h-4 rounded-full bg-neutral-850 text-white font-mono text-[9px] font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="text-xs text-neutral-200 font-medium truncate">
                        {step}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeWarmupStep(idx)}
                      className="text-neutral-500 hover:text-white p-1 cursor-pointer"
                      title="Remove Warmup Step"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-neutral-500 italic text-center py-1">
                No warmup steps specified. Add steps below!
              </p>
            )}

            {/* Add Custom Warmup Step */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                placeholder="Add warmup step (e.g. 5 min jump rope)..."
                value={newWarmupStep}
                onChange={(e) => setNewWarmupStep(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addWarmupStep();
                  }
                }}
                className="flex-1 bg-black border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-white"
              />
              <button
                type="button"
                onClick={() => addWarmupStep()}
                className="bg-white text-black hover:bg-neutral-200 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Add Step</span>
              </button>
            </div>

            {/* Preset Warmup Chips */}
            <div className="pt-1">
              <span className="text-[10px] font-mono text-neutral-400 block mb-1.5 uppercase">
                Quick Preset Protocols
              </span>
              <div className="flex flex-wrap gap-1">
                {presetWarmups.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => addWarmupStep(preset)}
                    className="text-[10px] font-mono bg-black hover:bg-neutral-800 text-neutral-300 hover:text-white px-2 py-1 rounded-md border border-neutral-800 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-2.5 h-2.5 text-neutral-400" />
                    <span>{preset}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Exercise Items Checklist */}
          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-2">
              Exercise Checklist ({exercises.length})
            </label>
            <div className="space-y-2">
              {exercises.map((ex) => (
                <div
                  key={ex.id}
                  className="bg-black border border-neutral-850 rounded-xl p-2.5 flex items-center justify-between gap-2"
                >
                  <div
                    onClick={() => toggleExercise(ex.id)}
                    className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0"
                  >
                    <div
                      className={`w-5 h-5 rounded border flex items-center justify-center transition-colors shrink-0 ${
                        ex.completed ? 'bg-white border-white text-black' : 'border-neutral-700 bg-neutral-950'
                      }`}
                    >
                      {ex.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span
                        className={`text-xs block font-medium truncate ${
                          ex.completed ? 'line-through text-neutral-500' : 'text-white'
                        }`}
                      >
                        {ex.name}
                      </span>
                      <span className="text-[10px] text-neutral-400 font-mono">
                        {ex.sets} sets × {ex.reps} {ex.weight ? `(${ex.weight})` : ''}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeExercise(ex.id)}
                    className="text-neutral-500 hover:text-white p-1 cursor-pointer"
                    title="Remove Exercise"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Quick Add Exercise */}
            <div className="mt-3 bg-neutral-900 border border-neutral-800 rounded-xl p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-neutral-300 uppercase tracking-wider block">
                  Add Exercise or From Catalog
                </span>
                <button
                  type="button"
                  onClick={() => setShowCatalog(!showCatalog)}
                  className="text-[10px] font-mono text-neutral-300 hover:text-white bg-black px-2 py-1 rounded border border-neutral-800 flex items-center gap-1 cursor-pointer"
                >
                  <BookOpen className="w-3 h-3" />
                  <span>{showCatalog ? 'Hide Catalog' : 'Browse Catalog'}</span>
                </button>
              </div>

              {/* Collapsible Catalog Selector */}
              {showCatalog && (
                <div className="bg-black border border-neutral-800 rounded-xl p-2.5 space-y-2 max-h-48 overflow-y-auto pr-1">
                  <span className="text-[10px] font-mono text-neutral-400 block uppercase">
                    Select protocol to add to today's workout:
                  </span>
                  {EXERCISE_CATALOG.slice(0, 10).map((catEx) => (
                    <div
                      key={catEx.id}
                      className="bg-neutral-950 border border-neutral-850 rounded-lg p-2 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-xs font-bold text-white block">{catEx.name}</span>
                          <span className="text-[10px] text-neutral-400 font-mono">
                            {catEx.defSets} sets × {catEx.defReps} • {catEx.category}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => addExerciseFromCatalog(catEx)}
                          className="bg-white text-black hover:bg-neutral-200 text-[10px] font-bold px-2 py-1 rounded flex items-center gap-0.5 cursor-pointer"
                        >
                          <Plus className="w-2.5 h-2.5" />
                          <span>Add</span>
                        </button>
                      </div>

                      {catEx.procedure && (
                        <p className="text-[10px] text-neutral-400 border-t border-neutral-900 pt-1 mt-1 leading-snug">
                          <strong className="text-neutral-300">Procedure:</strong> {catEx.procedure}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <input
                type="text"
                placeholder="Exercise name (e.g. Box Jumps)"
                value={newExName}
                onChange={(e) => setNewExName(e.target.value)}
                className="w-full bg-black border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-white"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  min="1"
                  placeholder="Sets"
                  value={newExSets}
                  onChange={(e) => setNewExSets(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-black border border-neutral-800 rounded-lg px-2 py-1 text-xs text-white font-mono"
                />
                <input
                  type="text"
                  placeholder="Reps (e.g. 4 reps)"
                  value={newExReps}
                  onChange={(e) => setNewExReps(e.target.value)}
                  className="w-full bg-black border border-neutral-800 rounded-lg px-2 py-1 text-xs text-white"
                />
                <input
                  type="text"
                  placeholder="Load (opt)"
                  value={newExWeight}
                  onChange={(e) => setNewExWeight(e.target.value)}
                  className="w-full bg-black border border-neutral-800 rounded-lg px-2 py-1 text-xs text-white font-mono"
                />
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={addExercise}
                  className="bg-white text-black hover:bg-neutral-200 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Add Exercise</span>
                </button>
              </div>
            </div>
          </div>

          {/* Workout Notes */}
          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
              Workout Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notes about today's workout, RPE, or soreness..."
              className="w-full bg-black border border-neutral-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-white resize-none"
            />
          </div>

          {/* Action buttons */}
          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-neutral-800 bg-neutral-900 text-xs font-semibold text-neutral-300 hover:border-neutral-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-white text-black text-xs font-bold hover:bg-neutral-200 transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4 stroke-[2.5]" />
              <span>Save Session</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
};