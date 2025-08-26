<?php

namespace App\Traits;

use App\Models\History;

trait LogsHistory
{
    protected static function bootLogsHistory()
    {
        static::created(function ($model) {
            self::logHistory('created', $model);
        });

        static::updated(function ($model) {
            $dirty = $model->getDirty();
            if (count($dirty) === 1 && isset($dirty['updated_at'])) {
                // Skip logging if only 'updated_at' is changed
                return;
            }
            // Log History only if other attributes are changed
            self::logHistory('updated', $model);
        });

        static::deleted(function ($model) {
            self::logHistory('deleted', $model);
        });
    }

    protected static function logHistory(string $action, $model)
    {
        History::create([
            'action'     => $action,
            'model_type' => class_basename($model),
            'model_id'   => $model->id,
            'user_id'    => auth()->id(),
        ]);
    }
}
