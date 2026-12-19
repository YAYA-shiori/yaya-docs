# GETSECCOUNT
**Category:** システム情報

## Signature
```
GETSECCOUNT( [yyyy|datetext [, mm [, dd [, wd [, HH [, MM [, SS [, timezone]]]]]]]] )
```

## Parameters
| Parameter | Description |
|-----------|-------------|
| yyyy | Gregorian year (4 digits) |
| mm | Month (1–12) |
| dd | Day |
| wd | Day of the week (specify 0; any value is ignored) |
| HH | Hour |
| MM | Minute |
| SS | Second |
| timezone | (Optional) Time zone of the specified date and time. Defaults to the OS local time. Uses the same format as [GETTIME](GETTIME.md#タイムゾーンの指定) |
| datetext | Alternative: a date string in a format such as `'Sun, 06 Nov 1994 08:49:37 GMT'` or `'2024-01-01T09:00:00+09:00'` |

## Returns
The number of seconds elapsed from EPOCH (1970/1/1 00:00:00 UTC) to the specified date and time (or the current date and time), as a number.

## Description
Returns the number of seconds elapsed from EPOCH to the current time or a specified date and time. Equivalent to the C `time()` function.

- If all arguments are omitted, the current time is used.
- If some arguments are omitted, their values are filled in from the current time in `timezone`.
- Values may be outside the normal date range (e.g., specifying 13 for the month gives January of the following year).
- The date and time components are interpreted as local time. For UTC or another time zone, specify the eighth argument, `timezone` (`GETSECCOUNT(2024,1,1,0,0,0,0,'UTC')`). Local daylight saving time is determined using the rules in effect at the specified date and time.
- If there are 9 or more arguments, the eighth and subsequent arguments are ignored, the first 7 are read as local time, and warning W0030 is issued ([GETLASTERROR](GETLASTERROR.md) returns 30). This allows the return value of [GETTIME](GETTIME.md) (9 elements) to be modified and passed directly as `GETSECCOUNT(_array)`. In this case, `timezone` cannot be used (it is valid only with 8 arguments). If 7 elements are sufficient, use `GETSECCOUNT(_array[0,6])` to avoid the warning.

### Date strings
`datetext` accepts the following formats. The day of the week may be omitted in HTTP formats.

```
Sun, 06 Nov 1994 08:49:37 GMT      RFC 822 / RFC 1123
Sunday, 06-Nov-94 08:49:37 GMT     RFC 850（年が2桁のときは 70-99 が19xx、00-69 が20xx）
Sun Nov  6 08:49:37 1994           C の asctime
2024-01-01T09:00:00+09:00          ISO 8601
```

ISO 8601 accepts the following forms.

| Form | Example |
|----|----|
| Date | `2024-01-01` (time is 00:00:00) |
| Date and time | `2024-01-01T09:30`, `2024-01-01T09:30:15`, `2024-01-01 09:30:15` (`T` may be lowercase or a space) |
| Fractional seconds | `2024-01-01T09:30:15.123` (fractional seconds are truncated) |
| Time zone | `Z`, `+09:00`, `+0900`, `+09`, `-05:00` |
| Basic format | `20240101`, `20240101T093015Z` |

Invalid dates (`2024-02-30`) and out-of-range times (`25:00`) cannot be parsed. `24:00:00` is treated as midnight on the following day, and `60` seconds as a leap second.

- If a time zone appears at the end (such as `GMT`, `+0900`, `+09:00`, `-0500`, or `JST` for HTTP formats, or `Z` or `+09:00` for ISO 8601), the date and time are read in that zone. The example `GMT` string yields `784111777`, regardless of the execution environment's time zone.
- Date strings without a time zone (such as asctime format or `2024-01-01T09:00:00`) are read as local time.
- Unparseable strings, unknown month names, and invalid dates cause warning W0012 ([GETLASTERROR](GETLASTERROR.md) returns 12) and return `-1`. The same applies to out-of-range values.

## Example
```
// 2006年14月25日 15:56:40 のEPOCH秒を取得し、GETTIMEで日付に変換する例
// （月14 = 翌年2月）
_array = GETTIME(GETSECCOUNT(2006, 14, 25, 0, 15, 56, 40))
"%(_array[1])月%(_array[2])日"
// 結果: "2007年2月25日" のように表示される

// UTCの日時から求める
_sec = GETSECCOUNT(2024, 1, 1, 0, 0, 0, 0, 'UTC')   // 1704067200

// ISO 8601 の文字列から求める
_sec = GETSECCOUNT('2024-01-01T09:00:00+09:00')     // 1704067200
```

## Compatibility
- Available since the earliest versions of YAYA.
- Tc606-1 and later: Added the eighth argument, `timezone`, and ISO 8601 date strings.
- Tc608-12: Changed calls with 9 or more arguments to ignore the eighth and subsequent arguments and issue warning W0030. In Tc606-1–Tc608-11, passing the return value of GETTIME directly caused the elapsed days in the year (eighth element) to be read as `timezone` (an offset in seconds), shifting the result (before Tc606-1, the eighth and subsequent elements were discarded).
- Tc606-1: Fixed time zones in date strings being read as local time, causing a 9-hour shift in Japanese time (negative offsets such as `-0500` and two-digit years in RFC 850 format were also read incorrectly). Unparseable strings now return `-1` and a warning. Also fixed years from 2100 onward being counted as leap years, and dates in time zones with daylight saving time being converted using the current daylight saving rules.

## See Also
- GETTIME
- GETTIMEZONE
