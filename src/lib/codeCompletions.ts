import type { Language } from '../api/types'

const words = (text: string) => text.trim().split(/\s+/)

/** 언어마다 자동완성에 띄울 예약어와, 문제를 풀 때 자주 쓰는 이름 */
export const codeCompletions: Record<Language, { keywords: string[]; names: string[] }> = {
  PYTHON: {
    keywords: words(`
      False None True and as assert break case class continue def del elif else except finally for from global if
      import in is lambda match nonlocal not or pass raise return try while with yield
    `),
    names: words(`
      abs all any append bin bool chr collections Counter defaultdict deque dict divmod enumerate extend filter float
      format heapq hex index input insert int isdigit items itertools join keys len list lower map math max min ord
      pop popleft pow print range readline remove replace reverse reversed round set sort sorted split str strip sum
      sys tuple upper values zip
    `),
  },
  C: {
    keywords: words(`
      break case char const continue default define do double else enum extern float for goto if include int long
      return short signed sizeof static struct switch typedef union unsigned void while
    `),
    names: words(`
      EOF NULL abs atoi bool calloc false fgets free getchar isalpha isdigit islower isupper main malloc math memcpy
      memset pow printf putchar puts qsort realloc scanf sqrt stdbool stdin stdio stdlib stdout strcat strchr strcmp
      strcpy string strlen strncmp strncpy strstr tolower toupper true
    `),
  },
  JAVA: {
    keywords: words(`
      abstract boolean break byte case catch char class continue default do double else enum extends false final
      finally float for if implements import instanceof int interface long new null private protected public return
      short static super switch this throw throws true try var void while
    `),
    names: words(`
      ArrayDeque ArrayList Arrays BufferedReader Character Collections Deque Double Exception HashMap HashSet
      IOException InputStreamReader Integer LinkedList List Long Main Map Math Object PriorityQueue Queue Scanner Set
      Stack String StringBuilder StringTokenizer System add append charAt close contains containsKey equals get
      getOrDefault hasNext hasNextInt isEmpty length main max min next nextInt nextLine out parseInt peek poll pop
      print printf println push put readLine remove size sort split sqrt substring toCharArray toString trim util
      valueOf
    `),
  },
}
