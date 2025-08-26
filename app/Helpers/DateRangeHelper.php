<?php

use Carbon\Carbon;

if (! function_exists('getDateRange')) {
    /**
     * Get start and end date from request or fallback to today
     *
     * @param string|null $startDate
     * @param string|null $endDate
     * @return array
     */
    
    function getDateRange(?string $startDate = null, ?string $endDate = null): array
    {
        return [
            Carbon::parse($startDate ?? now())->startOfDay(),
            Carbon::parse($endDate ?? now())->endOfDay(),
        ];
    }
}
