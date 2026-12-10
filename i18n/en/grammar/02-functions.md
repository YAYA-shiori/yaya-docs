# Functions

## Overview

In YAYA, a "function" is

- Takes 0 or more arguments
- Selects and returns one output from 0 or more "output candidates"

a collection of operations that does the above.

The number of arguments is stored in the variable `_argc`, and each argument is stored in `_argv[n]`. n is the argument's index, starting from 0.

Output candidates are strings, numbers, variable names, and other items written directly in a function without a left-hand value (the left side of `=`). If there are multiple output candidates, YAYA selects one of them as the function's output (return value).

An error occurs if multiple functions have the same name (take particular care when modifying an existing ghost).

The following "Basic structure" describes functions in YAYA as a general-purpose language DLL. You can skip it if you are not sure what it means.

## Basic structure

The following is the complete program code that returns the string `"Hello World"` when `request` is executed.

```
request
{
    "Hello World"
}
```

When the module that loaded YAYA executes `HGLOBAL request(HGLOBAL h, long *len)`, this script runs and returns `"Hello World"`. The same applies to `load` and `unload`. However, `load` and `unload` do not return values, so writing an output string in them has no effect. Write initialization code, such as code that assigns initial values to variables, in `load`, and cleanup code in `unload`.

You only need to write the functions you need; you can omit the others. For example, the example above does not define `load` or `unload`, but this is not an error; they simply do nothing. In an extreme case, even having no dictionary files at all is not an error. In this case, `load` and `unload` do nothing, and `request` returns an empty string.

`load` and `request` each take one argument, which can be accessed through variables. The variables are named `_argc` and `_argv`, and resemble the interface of the `main` function in C.

### _argc

The number of arguments. For `load` and `request`, this is 1 because each takes a single string argument. For `unload`, this is 0 because it takes no arguments.

### _argv

Contains the arguments themselves. It is an array with `_argc` elements, each accessed using the operator `[i]`. The index i starts at 0. For example, if `_argc` is 1, `_argv[0]` is available and contains the argument.

To summarize the basics, the following program code stores `"Hello"` in the variable `str` in `load`, then combines and returns the string passed as an argument to `request` and `str`.

```
load
{
    str = "Hello"
}

request
{
    str + " " + _argv[0] + "!"
}
```

If `request` is executed with `"World"` as the input string, the result is `"Hello World!"`.

## Syntax

The following rules apply.

- Blank lines (lines containing only a newline), everything after `//`, and regions enclosed by `/*` and `*/` are treated as comments
- If a line ends with a slash (`/`), the next line is joined to the end of that line
- Whitespace characters can be freely inserted at the beginning of a line and between words. Whitespace characters are spaces and tabs
- Multiple statements can be written on one line by separating them with semicolons (`;`)

Thus, the Hello World code above can be written on one line as follows.

```
request{"Hello World"}
```

The following also works (although this style is not recommended).

```
req/
uest          {
"/
Hello World"  }
```

Whitespace at the beginning of the line after `/` (the line being joined) is treated as indentation and removed. Therefore, the following strings are joined into `"ABCDEFG"`, not `"ABCD　　EFG"`.

```
"ABCD/
    EFG"
```

Regarding the fourth rule, the following `request` calculates the answer to 1+2 and returns it as a Japanese sentence.

```
request
{
    answer = 1 + 2
    "答えは" + answer + "です。"
}
```

Using a semicolon, it can be written as follows.

```
request
{
    answer = 1 + 2; "答えは" + answer + "です。"
}
```

Extra semicolons cause no problems. They are ignored and do not affect execution. Therefore, if you are accustomed to C syntax, you can always write a semicolon at the end of each line.

## Defining and executing user-defined functions

In addition to `load`, `unload`, and `request`, you can create functions with any name you like. You can execute a function you have created simply by writing its name.

```
request
{
    hello
}

hello
{
    "Hello World"
}
```

The above is the simplest example, and `request` returns `"Hello World"` as a result. The following is a slightly more complex example that produces the same result.

```
request
{
    combine("Hello", "World")
}

combine
{
    _argv[0] + " " + _argv[1]
}
```

When you add `( )` after a function name and write comma-separated values inside it, those values are treated as arguments passed to that function. The values are stored in the variables `_argv` and `_argc` and can be accessed within the function. In this example, inside the `combine` function, `_argc` is 2, `_argv[0]` is `"Hello"`, and `_argv[1]` is `"World"`.

### Names that cannot be used as function names

Function names can be chosen freely, but names that violate the following rules cause an error.

- Starts with a digit from 0 to 9
    - It may be interpreted as a numeric constant
- Starts with an underscore (`_`)
    - Names starting with an underscore are used for local variables
- Contains any of the following characters: space　`!`　`"`　`#`　`$`　`%`　`&`　`(`　`)`　`*`　`+`　`,`　`-`　`/`　`:`　`;`　`<`　`=`　`>`　`?`　`@`　`[`　`]`　`` ` ``　`{`　`|`　`}`　`~`
    - It is best not to use symbols other than underscores
- Exactly matches a reserved word
    - Uppercase letters and underscores are used for system functions
    - Also avoid names used for control structures, such as `for`, `while`, and `if`

### Recursive calls

Functions can call themselves recursively. The following example calculates a factorial, a common example of recursion.

```
request
{
    factorial(5)
}

factorial
{
    if !_argv[0]
        1
    else
        factorial(_argv[0] - 1)*_argv[0]
}
```

`request` returns 120.

## Selection methods

```
request
{
    "Hello World"
    "こんにちは世界"
    "Hallo Welt"
}
```

When listed this way, these are treated as equally weighted "output candidates", and one of them is selected as the output. You can specify one of the following selection methods. However, `void` and `array` / `pool_array` are used only for special purposes.

| Method | Description |
|------|------|
| Unspecified / `random` | Selects randomly (default) |
| `nonoverlap` | Avoids selecting the same candidate as the previous time where possible |
| `sequential` | Outputs candidates in the order listed, returning to the beginning after the last one |
| `array` | Returns a generic array combining all output candidates (not a method for selecting one candidate; see [Common mistakes with array](02-functions.md#array-の間違いやすい例)) |
| `void` | Outputs nothing |
| `all` (Tc567-1) | Combines all candidates into one string |
| `last` (Tc567-1) | Selects the last candidate |

Specify a selection method by adding it after the function name, as in `: nonoverlap`.

```
request : nonoverlap
{
    "Hello World"
    "こんにちは世界"
    "Hallo Welt"
}
```

```
request : sequential
{
    "Hello World"
    "こんにちは世界"
    "Hallo Welt"
}
```

For some functions, the number of output candidates varies each time they run. For example, the following function has either 2 or 4 candidates, depending on the value of the variable `i`.

```
request : sequential
{
    if i {
        "1"
        "2"
    }
    "3"
    "4"
}
```

When the number of candidates changes, the cycling order for `nonoverlap` and `sequential` is reset and starts over. Only in this situation can the same value be output twice in a row.

### array

Returns a generic array combining all output candidates as the function's return value.

```
request : array
{
    "This is a pen."
    ("A","B","C")
    3.14
}
```

The output is the generic array `("This is a pen.", "A", "B", "C", 3.14)`.

### Common mistakes with array

Although `array` appears in the selection method table, unlike `random` and `sequential`, it does not select one candidate. It returns all candidates as a generic array.

If you write code assuming that `array` means "select randomly from the block", the result will differ from what you expect.

```
request : array
{
    "x"
    {
        "y"
        "z"
    }
}
```

This function returns the three-element generic array `("x", "y", "z")`, not one of `"x"`, `"y"`, or `"z"`. Nested blocks also inherit `array`, so the inner candidates become elements at the same level as the outer candidates.

To select randomly, use `random` instead of `array` (or omit the method for the same result). To select candidates in a nested block with the same probability as outer candidates, use `random_pool` ([Modifiers](02-functions.md#修飾子)).

To select only some candidates inside an `array`, specify a selection method on that block. The following function returns either `("x", "y")` or `("x", "z")`.

```
request : array
{
    "x"
    random : {
        "y"
        "z"
    }
}
```

### Combining array and pool

`array_pool` (also written `pool_array`) produces the same result as `array`. With `sequential_pool`, the presence or absence of `_pool` changes how nested candidates are handled, but it makes no difference with `array`.

`_pool` is a modifier that places candidates from nested blocks at the same level as outer candidates for selection. Since `array` returns all candidates together, including those in nested blocks, adding `_pool` does not change the resulting sequence. The results of `array` and `array_pool` matched for arrays inside nested blocks, regions separated by `--`, `for` loops, and blocks nested two levels deep.

The implementation stores the selection method (`random` `nonoverlap` `sequential` `array`) and `pool` as separate flags, so any combination can be written. Therefore, `array_pool` is syntactically valid and does not cause an error. `array_pool` has no meaning distinct from `array`, and their results are not distinguished.

### void

Outputs nothing. In the following example, `request` does not output any of the 3 candidates.

```
request : void
{
    "Hello World"
    "こんにちは世界"
    "Hallo Welt"
}
```

Note that this means "output nothing", not "execute nothing". Functions and expressions written inside the block are still evaluated.

```
increment_i : void
{
    i++
    i
}
```

The function `increment_i` above adds 1 to `i`. Without `void`, this function returns the result of the addition, but with `void`, it returns no value and only performs the addition.

### all

Implemented in Tc567-1. Combines all selection candidates into one string.

### last

Implemented in Tc567-1. Selects the last selection candidate as the output.

## Modifiers

**`_pool`**: Places candidates from blocks inside the block marked with `_pool` at the same level as outer candidates for selection. It can be applied to a function itself (`OnTest : _pool`) or to a block (`_pool : {`).

Normally, a nested block counts as one candidate as a whole. In the example below, `"x"` has a probability of 1/2, while `"y"` and `"z"` each have a probability of 1/4:

```
OnTest
{
  "x"
  {
    "y"
    "z"
  }
}
```

With `_pool`, the inner block's candidates are flattened, so `"x"`, `"y"`, and `"z"` each have a probability of 1/3:

```
OnTest : _pool
{
  "x"
  {
    "y"
    "z"
  }
}
```

- Candidates are flattened regardless of nesting depth (adding `"z"` and `"w"` at the third level gives each of the 4 candidates a probability of 1/4)
- The contents of `if`, `elseif`, and `else` are also flattened. Candidates in blocks that are not executed because their conditions are false are not added. With `if 条件 { "b" "c" }`, `"b"` and `"c"` are selected with the same probability as the outer candidates only when the condition is true
- Candidates inside `while`, `for`, and `foreach` are added once per iteration (a `"y"` inside a `for` that runs twice counts as two candidates)
- A block with an explicit selection method, such as `nonoverlap : {`, is not flattened and remains a single candidate
- When combining it with a selection method, write `_pool_nonoverlap` or `_pool_sequential` (`_` can be omitted). If no method is specified, `random_pool` (or simply `pool`) selects randomly. You can also write `nonoverlap_pool`, `sequential_pool`, or `array_pool`. Non-repetition or sequential selection applies to all candidates after flattening. `array_pool` produces the same result as `array` ([Combining array and pool](02-functions.md#array-と-pool-の組み合わせ))
- When applied to a block, it affects only the inside of that block. The outer block counts the block as one candidate
- `_pool` and `melt_` cannot both be specified on the same block or function

The following example shows how selection probabilities change with and without `_pool`. In the following function, without `_pool`, `"Hello World"` has a probability of 50%, while `"こんにちは世界"` and `"Hallo Welt"` each have a probability of 25%. With `: random_pool` (or just `_pool`), each of the 3 candidates has a probability of 33.3%. `if 1` is always true.

```
request : random
{
    "Hello World"
    if 1 {
        "こんにちは世界"
        "Hallo Welt"
    }
}
```

```
OnTest : _pool_nonoverlap
{
  "通常のセリフ"
  if is_rainy {
    "雨の日のセリフ1"
    "雨の日のセリフ2"
  }
}
```

When `is_rainy` is true, the 3 lines of dialogue are selected with equal probability, without consecutive repetition. When it is false, only `"通常のセリフ"` remains.

**`melt_`**: Uses a generic array to produce a parallel output effect. When applied to a block, if the output selected by that block is a generic array, it separates the elements and adds them to the output candidates of the immediately enclosing block (the same effect as [`parallel`](05-arrays.md)). It can be combined with a selection method, as in `melt_nonoverlap`. It is also inherited by inner blocks that do not specify a selection method.

```
OnTest
{
    "test"
    "test2"
    melt_nonoverlap : {
        ("red","green","blue")
    }
}
```

Result: one of "test", "test2", "red", "green", or "blue".

When applied to a function itself, there is no enclosing block, so generic array candidates are flattened before selection (Tc574-9 / Tc603-2 and later). Generic arrays returned with `return` are not flattened.

```
OnTest : melt_nonoverlap
{
    "test"
    "test2"
    ("red","green","blue")
}
```

Result: one of the same 5 candidates as above is selected, avoiding consecutive repetition.

Through Tc574-8 / Tc603-1, `melt_` applied to a function itself had no effect, and a generic array remained a single candidate. Also, `melt_` applied to a block nested two or more levels deep added candidates to the function's outermost block rather than the immediately enclosing block.

## Nesting

```
request
{
    {
        "Hello World"
        "こんにちは世界"
    }

    "Hallo Welt"
}
```

Any number of `{ }` blocks can be nested hierarchically. Each behaves like the top-level `{ }`, selecting and outputting one of its enclosed candidates. However, the only selection method is random selection; methods such as `nonoverlap` and `sequential` cannot be specified as they can at the top level (as of Tc564-1, they can be specified as described in "Selection methods within nested blocks" below).

In the example above, it may seem that the result would be the same with or without the nested `{ }`, but that is not the case. Without the nested `{ }`, each candidate has an equal probability of 1/3 of being output. In the example above, however, one of `"Hello World"` and `"こんにちは世界"` is selected first, and then the output is selected from that result and the remaining `"Hallo Welt"`. Thus, the probability of each of `"Hello World"` and `"こんにちは世界"` appearing is 1/4, while that of `"Hallo Welt"` is 1/2.

### Selection methods within nested blocks

As of Tc564-1, each nested block can have one of the selection methods described in the previous section.

```
request
{
    nonoverlap : {
        "Hello World"
        "こんにちは世界"
    }

    "Hallo Welt"
}
```

To specify a selection method for a `{ }` block immediately following an `if` statement or similar construct, separate it with `;` as shown below, or add a line break.

```
request
{
    if 1 ; nonoverlap : {
        "Hello World"
        "こんにちは世界"
    }

    "Hallo Welt"
}
```

```
request
{
    if 1
    nonoverlap : {
        "Hello World"
        "こんにちは世界"
    }

    "Hallo Welt"
}
```

## Output delimiter

```
request
{
    "Hello"
    "Perfect"
    "Peaceful"
    --
    " Wor"
    --
    "ld"
    "th"
}
```

`--` is an output delimiter that divides selection candidates into groups. The results selected from each group are then concatenated into a single string. Thus, executing the `request` above produces one of the following outputs.

```
"Hello World"
"Perfect World"
"Peaceful World"
"Hello Worth"
"Perfect Worth"
"Peaceful Worth"
```

Write `--` on a line by itself. You cannot write it on one line as in `"Hello" / "Perfect" -- …`; `/` is interpreted as division.

When used with `nonoverlap`, `sequential`, or `array`, the method applies to all possible combinations the function can produce, rather than to individual groups.

For example, `sequential` in:

```
request : sequential
{
    "1"
    "2"
    "3"
    --
    "A"
    "B"
}
```

produces output in the following order.

```
"1A" "2A" "3A" "1B" "2B" "3B" "1A" "2A" …
```

Similarly, `array` in:

```
request : array
{
    "1"
    "2"
    "3"
    --
    "A"
    "B"
}
```

outputs the generic array `("1A","1B","2A","2B","3A","3B")`.

YAYA can handle numbers and other values besides strings, but the output delimiter converts them all to strings and concatenates them as strings.
