# GETTIME
**Category:** システム情報

## Signature
```
GETTIME( [ sec [, timezone ] ] )
```

## Parameters
| Parameter | Description |
|-----------|-------------|
| sec | (Optional) Seconds elapsed since EPOCH (January 1, 1970, 00:00:00 UTC), as an integer. If omitted, returns the current system time. |
| timezone | (Optional) Time zone in which to obtain the date and time. Defaults to the OS local time ([Specifying a time zone](#タイムゾーンの指定)). |

## Returns
A generic array with the following structure:

| Index | Value | Details |
|------------|---|------|
| 0 | Year | Gregorian year |
| 1 | Month | Month |
| 2 | Day | Day |
| 3 | Day of the week | 0–6 (0=Sunday) |
| 4 | Hour | 24-hour format |
| 5 | Minute | Minute |
| 6 | Second | Second |
| 7 | Elapsed days in the year | Days elapsed since the start of the year (January 1 is 0) |
| 8 | Daylight saving time flag | 0=standard time / 1=daylight saving time |

If `sec` exceeds the supported range (approximately ±900 million years), warning W0012 is issued ([GETLASTERROR](GETLASTERROR.md) returns 12) and `-1` is returned.

## Description
Retrieves the current date and time. When `timezone` is omitted, it behaves like the C `localtime` function.

If `sec` is specified, it is interpreted as the number of seconds elapsed since EPOCH, and the corresponding date and time are returned. Combined with GETSECCOUNT, this can be used to calculate dates such as 10 days from now.

Local daylight saving time is determined using the rules in effect at `sec` (not whether the current time is in daylight saving time).

### Specifying a time zone
Specify one of the following for `timezone`.

| Specification | Meaning |
|------|------|
| Omitted, `""`, `"local"` | OS local time |
| `"UTC"`, `"GMT"`, `"Z"` | UTC |
| `"+09:00"`, `"+0900"`, `"+09"`, `"-5"` | Fixed offset from UTC (hours and minutes; east is positive) |
| `"JST"`, `"EST"`, `"EDT"`, `"CST"`, `"CDT"`, `"MST"`, `"MDT"`, `"PST"`, `"PDT"` | Fixed offset by name |
| Integer | Fixed offset from UTC (**seconds**, east is positive; `32400` is `+09:00`). Less than ±24 hours |

When a fixed offset is specified, daylight saving time is not considered, and the daylight saving time flag (index 8) is always 0. An unrecognized specification issues warning W0012 (GETLASTERROR returns 12) and is treated as local time.

The returned array can also be passed directly to [GETSECCOUNT](GETSECCOUNT.md) (Tc608-12 and later; when passed as 9 arguments, the eighth and subsequent arguments are ignored and warning W0030 is issued). To avoid the warning, restrict it to 7 elements, as in `GETSECCOUNT(_array[0,6])`. Even if the array was obtained with `timezone`, its date and time are read as local time rather than in that time zone, so pass the elements separately and specify `timezone` when converting back.

## Example

The current time as `sec` can be obtained with [GETSECCOUNT](GETSECCOUNT.md). This makes it easy to calculate the time a given number of days before or after the present.

```
//10日後は何月何日？
_array = GETTIME()
"今は%(_array[0])年%(_array[1])月%(_array[2])日　%(_array[4])時%(_array[5])分%(_array[6])秒／"
--
_array = GETTIME(GETSECCOUNT(_array[0],_array[1],_array[2] + 10,0,_array[4],_array[5],_array[6]))
"10日後は%(_array[0])年%(_array[1])月%(_array[2])日　%(_array[4])時%(_array[5])分%(_array[6])秒\n"
```

```
// UTCでの日時
_utc = GETTIME(GETSECCOUNT(), 'UTC')

// 1970/1/1 00:00:00 UTC は、日本時間（+09:00）では 9時
_jst = GETTIME(0, '+09:00')      // 1970,1,1,4,9,0,0,0,0
```

## Compatibility
- YAYA: Available since the earliest versions.
  - Tc542-1 and later: Added elapsed days in the year (index 7) and the daylight saving time flag (index 8).
  - Tc606-1 and later: Added the `timezone` parameter.
- Tc606-1: Fixed elapsed days in the year on Windows to start at 0, like `localtime`, instead of counting January 1 as 1. The daylight saving time flag and times in time zones where daylight saving time varies by date are now determined at `sec` rather than at the current time.
- AYA 5.8: Supports calls without arguments only.

## See Also
- GETSECCOUNT
- GETTIMEZONE
- GETTICKCOUNT
- GETTYPE
