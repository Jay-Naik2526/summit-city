# All-in-one Claude Code prompt

Open Claude Code in an empty folder and paste this whole file (or save it there and say: "Follow Summit_City_Prompt.md").

---

Build a personal web app called "Summit City" to track my DSA practice and Coursera courses. Only I use it.

## How to work
1. First save everything under "APPENDIX: DSA_Plan.md" (at the end of this prompt) into `DSA_Plan.md`, exactly as written.
2. Show me a short plan (file structure, data model, screens, build phases). Wait for my OK.
3. Build one phase at a time. After each, run it, check it, then wait for my confirmation.
4. When you change a file, give me the complete file, never a partial snippet.

## Stack
- React + TypeScript + Vite, plain CSS with CSS variables (no UI kit, no template look)
- Framer Motion for motion
- No backend, no login. Save to localStorage behind one storage module, with Export and Import JSON backup
- Deployable to Vercel as a static site

## Data
- Write a script that parses `DSA_Plan.md` into typed JSON: week, dates, topic, day, problem number, name, link, difficulty, premium. Do not retype or invent problems. Test that it finds exactly 150.
- Courses, in this order:
  1. IBM RAG and Agentic AI Professional Certificate (Dec 2026 to Mar 2027)
  2. Machine Learning Specialization (Apr to Jun 2027)
  3. AWS Cloud Solutions Architect Professional Certificate (Jul to Aug 2027)
  4. PyTorch for Deep Learning Professional Certificate (Sep to Dec 2027)
  5. Machine Learning in Production (Jan 2028)
- Let me type in each course's module names myself. Do not make them up.

## Features
- Today: what to do now (today's problem, redos due, current course module). One click to open the problem
- Problem status: Solved alone / With hint / Failed. Plus minutes taken and a one-line note on the trick
- Spaced revision: schedule redo after 3, 7, 21 days. A failed redo resets the cycle
- Plan view by week, with a "push plan by 1 week" button for exam weeks (shifts dates, loses nothing)
- Courses view: module checklist, progress, certificate link, warning if behind schedule
- Stats: topic strength (share solved alone), activity heatmap, weekly streak (3 problems = week kept, so rest days never break it)
- Search and filter by topic, difficulty, status
- Keyboard: T today, P plan, C courses, / search

## Design: night city on a mountain (signature idea, make it excellent)
Home screen is one hand-built SVG scene, side view. A mountain trail climbs from base camp (bottom left) to the summit (top right, Jan 2028). My city grows along that trail.
- Each DSA topic is a district on the slope, in plan order. Each problem is one lit window in that district's tower
- Window states: dark outline = not started, warm filled = solved alone, half filled = with hint, cross mark = failed, slow blink = redo due. A district with overdue redos dims its street lamps
- Revision weeks are expedition camps (tent + flag). Phase 1 end is a high camp. The summit flag is "interview ready"
- A small climber with a headlamp stands at the current week. The trail behind is solid, ahead is dashed. If I am behind plan, show a faint "planned position" ghost ahead of the climber
- The 5 courses are 5 landmarks along the trail (observatory, lab, cloud station, forge, launch pad). Each builds up floor by floor as modules are ticked
- Altitude meter = problems solved out of 150
- Click a district or window to zoom in; side panel shows problem, link, status buttons, minutes, note
- Solving: window switches on, climber walks forward, short and satisfying. Finishing a topic: the tower beacon lights
- Sky follows real local time (night, dawn, day, dusk). Night is the default look and must look best
- Look: deep indigo sky, flat layered mountain silhouettes, warm amber window light, one cool accent for the trail. One condensed display font, a clean sans, a mono for numbers
- Today view is a "base camp" card: next problem, redos due, current course module
- Avoid: purple gradients, glassmorphism, generic card grids, emoji icons, stock illustration look
- Phone: scene becomes a vertical climb, scroll upward. Colour is never the only status signal. Keyboard reachable windows with labels, visible focus, respect reduced-motion
- Before building the scene, show me one static mock of it (3 districts, climber, one camp) and wait for my OK

## Phases
1. Data parser, storage, tests
2. Today view and status logging
3. City and mountain scene (static mock first)
4. Courses and stats
5. Polish, mobile, accessibility, deploy

Done means: refresh keeps data, export then import restores everything, push-week works, no console errors.

---

## APPENDIX: DSA_Plan.md

# Jay's DSA Plan (NeetCode 150, Python)

Phase 1: 74 core problems. Phase 2: remaining 76. Phase 3: revision and mocks.
Pace: 3 new problems a week (Mon, Wed, Fri), 35 to 45 min each. Sat: redo failed ones. Sun: rest.

Rules: try 20 min, then take a hint, then read the solution. Redo after 3, 7 and 21 days. Premium problems: use neetcode.io.
Busy or exam week: push the whole plan by one week. Never double up.

## Phase 1 · Core

### Week 1 (14 Dec 2026 to 20 Dec 2026) · Arrays & Hashing
- [ ] Mon · 1. [Contains Duplicate](https://leetcode.com/problems/contains-duplicate/) · Easy
- [ ] Wed · 2. [Valid Anagram](https://leetcode.com/problems/valid-anagram/) · Easy
- [ ] Fri · 3. [Two Sum](https://leetcode.com/problems/two-sum/) · Easy

### Week 2 (21 Dec 2026 to 27 Dec 2026) · Arrays & Hashing
- [ ] Mon · 4. [Group Anagrams](https://leetcode.com/problems/group-anagrams/) · Medium
- [ ] Wed · 5. [Top K Frequent Elements](https://leetcode.com/problems/top-k-frequent-elements/) · Medium
- [ ] Fri · 6. [Product of Array Except Self](https://leetcode.com/problems/product-of-array-except-self/) · Medium

### Week 3 (28 Dec 2026 to 03 Jan 2027) · Arrays & Hashing + Two Pointers
- [ ] Mon · 7. [Valid Sudoku](https://leetcode.com/problems/valid-sudoku/) · Medium
- [ ] Wed · 8. [Longest Consecutive Sequence](https://leetcode.com/problems/longest-consecutive-sequence/) · Medium
- [ ] Fri · 9. [Valid Palindrome](https://leetcode.com/problems/valid-palindrome/) · Easy

### Week 4 (04 Jan 2027 to 10 Jan 2027) · Two Pointers
- [ ] Mon · 10. [Two Sum II - Input Array Is Sorted](https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/) · Medium
- [ ] Wed · 11. [3Sum](https://leetcode.com/problems/3sum/) · Medium
- [ ] Fri · 12. [Container With Most Water](https://leetcode.com/problems/container-with-most-water/) · Medium

### Week 5 (11 Jan 2027 to 17 Jan 2027) · Sliding Window
- [ ] Mon · 13. [Best Time to Buy and Sell Stock](https://leetcode.com/problems/best-time-to-buy-and-sell-stock/) · Easy
- [ ] Wed · 14. [Longest Substring Without Repeating Characters](https://leetcode.com/problems/longest-substring-without-repeating-characters/) · Medium
- [ ] Fri · 15. [Longest Repeating Character Replacement](https://leetcode.com/problems/longest-repeating-character-replacement/) · Medium

### Week 6 (18 Jan 2027 to 24 Jan 2027) · Sliding Window + Stack
- [ ] Mon · 16. [Permutation in String](https://leetcode.com/problems/permutation-in-string/) · Medium
- [ ] Wed · 17. [Valid Parentheses](https://leetcode.com/problems/valid-parentheses/) · Easy
- [ ] Fri · 18. [Min Stack](https://leetcode.com/problems/min-stack/) · Medium

### Week 7 (25 Jan 2027 to 31 Jan 2027) · Stack + Binary Search
- [ ] Mon · 19. [Evaluate Reverse Polish Notation](https://leetcode.com/problems/evaluate-reverse-polish-notation/) · Medium
- [ ] Wed · 20. [Daily Temperatures](https://leetcode.com/problems/daily-temperatures/) · Medium
- [ ] Fri · 21. [Binary Search](https://leetcode.com/problems/binary-search/) · Easy

### Week 8 (01 Feb 2027 to 07 Feb 2027) · Revision (no new problems)
- [ ] Redo every problem marked failed or hinted
- [ ] Re-solve 3 random solved problems, 25 min timer

### Week 9 (08 Feb 2027 to 14 Feb 2027) · Binary Search
- [ ] Mon · 22. [Search a 2D Matrix](https://leetcode.com/problems/search-a-2d-matrix/) · Medium
- [ ] Wed · 23. [Koko Eating Bananas](https://leetcode.com/problems/koko-eating-bananas/) · Medium
- [ ] Fri · 24. [Find Minimum in Rotated Sorted Array](https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/) · Medium

### Week 10 (15 Feb 2027 to 21 Feb 2027) · Binary Search + Linked List
- [ ] Mon · 25. [Search in Rotated Sorted Array](https://leetcode.com/problems/search-in-rotated-sorted-array/) · Medium
- [ ] Wed · 26. [Reverse Linked List](https://leetcode.com/problems/reverse-linked-list/) · Easy
- [ ] Fri · 27. [Merge Two Sorted Lists](https://leetcode.com/problems/merge-two-sorted-lists/) · Easy

### Week 11 (22 Feb 2027 to 28 Feb 2027) · Linked List
- [ ] Mon · 28. [Linked List Cycle](https://leetcode.com/problems/linked-list-cycle/) · Easy
- [ ] Wed · 29. [Reorder List](https://leetcode.com/problems/reorder-list/) · Medium
- [ ] Fri · 30. [Remove Nth Node From End of List](https://leetcode.com/problems/remove-nth-node-from-end-of-list/) · Medium

### Week 12 (01 Mar 2027 to 07 Mar 2027) · Linked List + Trees
- [ ] Mon · 31. [Add Two Numbers](https://leetcode.com/problems/add-two-numbers/) · Medium
- [ ] Wed · 32. [LRU Cache](https://leetcode.com/problems/lru-cache/) · Medium
- [ ] Fri · 33. [Invert Binary Tree](https://leetcode.com/problems/invert-binary-tree/) · Easy

### Week 13 (08 Mar 2027 to 14 Mar 2027) · Trees
- [ ] Mon · 34. [Maximum Depth of Binary Tree](https://leetcode.com/problems/maximum-depth-of-binary-tree/) · Easy
- [ ] Wed · 35. [Diameter of Binary Tree](https://leetcode.com/problems/diameter-of-binary-tree/) · Easy
- [ ] Fri · 36. [Balanced Binary Tree](https://leetcode.com/problems/balanced-binary-tree/) · Easy

### Week 14 (15 Mar 2027 to 21 Mar 2027) · Trees
- [ ] Mon · 37. [Same Tree](https://leetcode.com/problems/same-tree/) · Easy
- [ ] Wed · 38. [Subtree of Another Tree](https://leetcode.com/problems/subtree-of-another-tree/) · Easy
- [ ] Fri · 39. [Lowest Common Ancestor of a Binary Search Tree](https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/) · Medium

### Week 15 (22 Mar 2027 to 28 Mar 2027) · Trees
- [ ] Mon · 40. [Binary Tree Level Order Traversal](https://leetcode.com/problems/binary-tree-level-order-traversal/) · Medium
- [ ] Wed · 41. [Binary Tree Right Side View](https://leetcode.com/problems/binary-tree-right-side-view/) · Medium
- [ ] Fri · 42. [Count Good Nodes in Binary Tree](https://leetcode.com/problems/count-good-nodes-in-binary-tree/) · Medium

### Week 16 (29 Mar 2027 to 04 Apr 2027) · Revision (no new problems)
- [ ] Redo every problem marked failed or hinted
- [ ] Re-solve 3 random solved problems, 25 min timer

### Week 17 (05 Apr 2027 to 11 Apr 2027) · Trees + Heap / Priority Queue
- [ ] Mon · 43. [Validate Binary Search Tree](https://leetcode.com/problems/validate-binary-search-tree/) · Medium
- [ ] Wed · 44. [Kth Smallest Element in a BST](https://leetcode.com/problems/kth-smallest-element-in-a-bst/) · Medium
- [ ] Fri · 45. [Kth Largest Element in a Stream](https://leetcode.com/problems/kth-largest-element-in-a-stream/) · Easy

### Week 18 (12 Apr 2027 to 18 Apr 2027) · Heap / Priority Queue
- [ ] Mon · 46. [Last Stone Weight](https://leetcode.com/problems/last-stone-weight/) · Easy
- [ ] Wed · 47. [K Closest Points to Origin](https://leetcode.com/problems/k-closest-points-to-origin/) · Medium
- [ ] Fri · 48. [Kth Largest Element in an Array](https://leetcode.com/problems/kth-largest-element-in-an-array/) · Medium

### Week 19 (19 Apr 2027 to 25 Apr 2027) · Backtracking
- [ ] Mon · 49. [Subsets](https://leetcode.com/problems/subsets/) · Medium
- [ ] Wed · 50. [Combination Sum](https://leetcode.com/problems/combination-sum/) · Medium
- [ ] Fri · 51. [Permutations](https://leetcode.com/problems/permutations/) · Medium

### Week 20 (26 Apr 2027 to 02 May 2027) · Backtracking + Tries + Graphs
- [ ] Mon · 52. [Word Search](https://leetcode.com/problems/word-search/) · Medium
- [ ] Wed · 53. [Implement Trie (Prefix Tree)](https://leetcode.com/problems/implement-trie-prefix-tree/) · Medium
- [ ] Fri · 54. [Number of Islands](https://leetcode.com/problems/number-of-islands/) · Medium

### Week 21 (03 May 2027 to 09 May 2027) · Graphs
- [ ] Mon · 55. [Max Area of Island](https://leetcode.com/problems/max-area-of-island/) · Medium
- [ ] Wed · 56. [Clone Graph](https://leetcode.com/problems/clone-graph/) · Medium
- [ ] Fri · 57. [Rotting Oranges](https://leetcode.com/problems/rotting-oranges/) · Medium

### Week 22 (10 May 2027 to 16 May 2027) · Graphs
- [ ] Mon · 58. [Pacific Atlantic Water Flow](https://leetcode.com/problems/pacific-atlantic-water-flow/) · Medium
- [ ] Wed · 59. [Course Schedule](https://leetcode.com/problems/course-schedule/) · Medium
- [ ] Fri · 60. [Course Schedule II](https://leetcode.com/problems/course-schedule-ii/) · Medium

### Week 23 (17 May 2027 to 23 May 2027) · 1-D DP
- [ ] Mon · 61. [Climbing Stairs](https://leetcode.com/problems/climbing-stairs/) · Easy
- [ ] Wed · 62. [Min Cost Climbing Stairs](https://leetcode.com/problems/min-cost-climbing-stairs/) · Easy
- [ ] Fri · 63. [House Robber](https://leetcode.com/problems/house-robber/) · Medium

### Week 24 (24 May 2027 to 30 May 2027) · Revision (no new problems)
- [ ] Redo every problem marked failed or hinted
- [ ] Re-solve 3 random solved problems, 25 min timer

### Week 25 (31 May 2027 to 06 Jun 2027) · 1-D DP
- [ ] Mon · 64. [House Robber II](https://leetcode.com/problems/house-robber-ii/) · Medium
- [ ] Wed · 65. [Coin Change](https://leetcode.com/problems/coin-change/) · Medium
- [ ] Fri · 66. [Word Break](https://leetcode.com/problems/word-break/) · Medium

### Week 26 (07 Jun 2027 to 13 Jun 2027) · 1-D DP + 2-D DP
- [ ] Mon · 67. [Longest Increasing Subsequence](https://leetcode.com/problems/longest-increasing-subsequence/) · Medium
- [ ] Wed · 68. [Unique Paths](https://leetcode.com/problems/unique-paths/) · Medium
- [ ] Fri · 69. [Longest Common Subsequence](https://leetcode.com/problems/longest-common-subsequence/) · Medium

### Week 27 (14 Jun 2027 to 20 Jun 2027) · Greedy + Intervals
- [ ] Mon · 70. [Maximum Subarray](https://leetcode.com/problems/maximum-subarray/) · Medium
- [ ] Wed · 71. [Jump Game](https://leetcode.com/problems/jump-game/) · Medium
- [ ] Fri · 72. [Insert Interval](https://leetcode.com/problems/insert-interval/) · Medium

### Week 28 (21 Jun 2027 to 27 Jun 2027) · Intervals
- [ ] Mon · 73. [Merge Intervals](https://leetcode.com/problems/merge-intervals/) · Medium
- [ ] Wed · 74. [Non-overlapping Intervals](https://leetcode.com/problems/non-overlapping-intervals/) · Medium

## Phase 2 · Complete the 150

### Week 29 (28 Jun 2027 to 04 Jul 2027) · Arrays & Hashing + Two Pointers + Sliding Window
- [ ] Mon · 75. [Encode and Decode Strings](https://leetcode.com/problems/encode-and-decode-strings/) · Medium · premium
- [ ] Wed · 76. [Trapping Rain Water](https://leetcode.com/problems/trapping-rain-water/) · Hard
- [ ] Fri · 77. [Minimum Window Substring](https://leetcode.com/problems/minimum-window-substring/) · Hard

### Week 30 (05 Jul 2027 to 11 Jul 2027) · Sliding Window + Stack
- [ ] Mon · 78. [Sliding Window Maximum](https://leetcode.com/problems/sliding-window-maximum/) · Hard
- [ ] Wed · 79. [Generate Parentheses](https://leetcode.com/problems/generate-parentheses/) · Medium
- [ ] Fri · 80. [Car Fleet](https://leetcode.com/problems/car-fleet/) · Medium

### Week 31 (12 Jul 2027 to 18 Jul 2027) · Stack + Binary Search
- [ ] Mon · 81. [Largest Rectangle in Histogram](https://leetcode.com/problems/largest-rectangle-in-histogram/) · Hard
- [ ] Wed · 82. [Time Based Key-Value Store](https://leetcode.com/problems/time-based-key-value-store/) · Medium
- [ ] Fri · 83. [Median of Two Sorted Arrays](https://leetcode.com/problems/median-of-two-sorted-arrays/) · Hard

### Week 32 (19 Jul 2027 to 25 Jul 2027) · Linked List
- [ ] Mon · 84. [Copy List with Random Pointer](https://leetcode.com/problems/copy-list-with-random-pointer/) · Medium
- [ ] Wed · 85. [Find the Duplicate Number](https://leetcode.com/problems/find-the-duplicate-number/) · Medium
- [ ] Fri · 86. [Merge k Sorted Lists](https://leetcode.com/problems/merge-k-sorted-lists/) · Hard

### Week 33 (26 Jul 2027 to 01 Aug 2027) · Linked List + Trees
- [ ] Mon · 87. [Reverse Nodes in k-Group](https://leetcode.com/problems/reverse-nodes-in-k-group/) · Hard
- [ ] Wed · 88. [Construct Binary Tree from Preorder and Inorder Traversal](https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/) · Medium
- [ ] Fri · 89. [Binary Tree Maximum Path Sum](https://leetcode.com/problems/binary-tree-maximum-path-sum/) · Hard

### Week 34 (02 Aug 2027 to 08 Aug 2027) · Trees + Heap / Priority Queue
- [ ] Mon · 90. [Serialize and Deserialize Binary Tree](https://leetcode.com/problems/serialize-and-deserialize-binary-tree/) · Hard
- [ ] Wed · 91. [Task Scheduler](https://leetcode.com/problems/task-scheduler/) · Medium
- [ ] Fri · 92. [Design Twitter](https://leetcode.com/problems/design-twitter/) · Medium

### Week 35 (09 Aug 2027 to 15 Aug 2027) · Revision (no new problems)
- [ ] Redo every problem marked failed or hinted
- [ ] Re-solve 3 random solved problems, 25 min timer

### Week 36 (16 Aug 2027 to 22 Aug 2027) · Heap / Priority Queue + Backtracking
- [ ] Mon · 93. [Find Median from Data Stream](https://leetcode.com/problems/find-median-from-data-stream/) · Hard
- [ ] Wed · 94. [Subsets II](https://leetcode.com/problems/subsets-ii/) · Medium
- [ ] Fri · 95. [Combination Sum II](https://leetcode.com/problems/combination-sum-ii/) · Medium

### Week 37 (23 Aug 2027 to 29 Aug 2027) · Backtracking
- [ ] Mon · 96. [Palindrome Partitioning](https://leetcode.com/problems/palindrome-partitioning/) · Medium
- [ ] Wed · 97. [Letter Combinations of a Phone Number](https://leetcode.com/problems/letter-combinations-of-a-phone-number/) · Medium
- [ ] Fri · 98. [N-Queens](https://leetcode.com/problems/n-queens/) · Hard

### Week 38 (30 Aug 2027 to 05 Sep 2027) · Tries + Graphs
- [ ] Mon · 99. [Design Add and Search Words Data Structure](https://leetcode.com/problems/design-add-and-search-words-data-structure/) · Medium
- [ ] Wed · 100. [Word Search II](https://leetcode.com/problems/word-search-ii/) · Hard
- [ ] Fri · 101. [Walls and Gates](https://leetcode.com/problems/walls-and-gates/) · Medium · premium

### Week 39 (06 Sep 2027 to 12 Sep 2027) · Graphs
- [ ] Mon · 102. [Surrounded Regions](https://leetcode.com/problems/surrounded-regions/) · Medium
- [ ] Wed · 103. [Graph Valid Tree](https://leetcode.com/problems/graph-valid-tree/) · Medium · premium
- [ ] Fri · 104. [Number of Connected Components in an Undirected Graph](https://leetcode.com/problems/number-of-connected-components-in-an-undirected-graph/) · Medium · premium

### Week 40 (13 Sep 2027 to 19 Sep 2027) · Graphs + Advanced Graphs
- [ ] Mon · 105. [Redundant Connection](https://leetcode.com/problems/redundant-connection/) · Medium
- [ ] Wed · 106. [Word Ladder](https://leetcode.com/problems/word-ladder/) · Hard
- [ ] Fri · 107. [Reconstruct Itinerary](https://leetcode.com/problems/reconstruct-itinerary/) · Hard

### Week 41 (20 Sep 2027 to 26 Sep 2027) · Advanced Graphs
- [ ] Mon · 108. [Min Cost to Connect All Points](https://leetcode.com/problems/min-cost-to-connect-all-points/) · Medium
- [ ] Wed · 109. [Network Delay Time](https://leetcode.com/problems/network-delay-time/) · Medium
- [ ] Fri · 110. [Swim in Rising Water](https://leetcode.com/problems/swim-in-rising-water/) · Hard

### Week 42 (27 Sep 2027 to 03 Oct 2027) · Revision (no new problems)
- [ ] Redo every problem marked failed or hinted
- [ ] Re-solve 3 random solved problems, 25 min timer

### Week 43 (04 Oct 2027 to 10 Oct 2027) · Advanced Graphs + 1-D DP
- [ ] Mon · 111. [Alien Dictionary](https://leetcode.com/problems/alien-dictionary/) · Hard · premium
- [ ] Wed · 112. [Cheapest Flights Within K Stops](https://leetcode.com/problems/cheapest-flights-within-k-stops/) · Medium
- [ ] Fri · 113. [Longest Palindromic Substring](https://leetcode.com/problems/longest-palindromic-substring/) · Medium

### Week 44 (11 Oct 2027 to 17 Oct 2027) · 1-D DP
- [ ] Mon · 114. [Palindromic Substrings](https://leetcode.com/problems/palindromic-substrings/) · Medium
- [ ] Wed · 115. [Decode Ways](https://leetcode.com/problems/decode-ways/) · Medium
- [ ] Fri · 116. [Maximum Product Subarray](https://leetcode.com/problems/maximum-product-subarray/) · Medium

### Week 45 (18 Oct 2027 to 24 Oct 2027) · 1-D DP + 2-D DP
- [ ] Mon · 117. [Partition Equal Subset Sum](https://leetcode.com/problems/partition-equal-subset-sum/) · Medium
- [ ] Wed · 118. [Best Time to Buy and Sell Stock with Cooldown](https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-cooldown/) · Medium
- [ ] Fri · 119. [Coin Change II](https://leetcode.com/problems/coin-change-ii/) · Medium

### Week 46 (25 Oct 2027 to 31 Oct 2027) · 2-D DP
- [ ] Mon · 120. [Target Sum](https://leetcode.com/problems/target-sum/) · Medium
- [ ] Wed · 121. [Interleaving String](https://leetcode.com/problems/interleaving-string/) · Medium
- [ ] Fri · 122. [Longest Increasing Path in a Matrix](https://leetcode.com/problems/longest-increasing-path-in-a-matrix/) · Hard

### Week 47 (01 Nov 2027 to 07 Nov 2027) · 2-D DP
- [ ] Mon · 123. [Distinct Subsequences](https://leetcode.com/problems/distinct-subsequences/) · Hard
- [ ] Wed · 124. [Edit Distance](https://leetcode.com/problems/edit-distance/) · Medium
- [ ] Fri · 125. [Burst Balloons](https://leetcode.com/problems/burst-balloons/) · Hard

### Week 48 (08 Nov 2027 to 14 Nov 2027) · 2-D DP + Greedy
- [ ] Mon · 126. [Regular Expression Matching](https://leetcode.com/problems/regular-expression-matching/) · Hard
- [ ] Wed · 127. [Jump Game II](https://leetcode.com/problems/jump-game-ii/) · Medium
- [ ] Fri · 128. [Gas Station](https://leetcode.com/problems/gas-station/) · Medium

### Week 49 (15 Nov 2027 to 21 Nov 2027) · Revision (no new problems)
- [ ] Redo every problem marked failed or hinted
- [ ] Re-solve 3 random solved problems, 25 min timer

### Week 50 (22 Nov 2027 to 28 Nov 2027) · Greedy
- [ ] Mon · 129. [Hand of Straights](https://leetcode.com/problems/hand-of-straights/) · Medium
- [ ] Wed · 130. [Merge Triplets to Form Target Triplet](https://leetcode.com/problems/merge-triplets-to-form-target-triplet/) · Medium
- [ ] Fri · 131. [Partition Labels](https://leetcode.com/problems/partition-labels/) · Medium

### Week 51 (29 Nov 2027 to 05 Dec 2027) · Greedy + Intervals
- [ ] Mon · 132. [Valid Parenthesis String](https://leetcode.com/problems/valid-parenthesis-string/) · Medium
- [ ] Wed · 133. [Meeting Rooms](https://leetcode.com/problems/meeting-rooms/) · Easy · premium
- [ ] Fri · 134. [Meeting Rooms II](https://leetcode.com/problems/meeting-rooms-ii/) · Medium · premium

### Week 52 (06 Dec 2027 to 12 Dec 2027) · Intervals + Math & Geometry
- [ ] Mon · 135. [Minimum Interval to Include Each Query](https://leetcode.com/problems/minimum-interval-to-include-each-query/) · Hard
- [ ] Wed · 136. [Rotate Image](https://leetcode.com/problems/rotate-image/) · Medium
- [ ] Fri · 137. [Spiral Matrix](https://leetcode.com/problems/spiral-matrix/) · Medium

### Week 53 (13 Dec 2027 to 19 Dec 2027) · Math & Geometry
- [ ] Mon · 138. [Set Matrix Zeroes](https://leetcode.com/problems/set-matrix-zeroes/) · Medium
- [ ] Wed · 139. [Happy Number](https://leetcode.com/problems/happy-number/) · Easy
- [ ] Fri · 140. [Plus One](https://leetcode.com/problems/plus-one/) · Easy

### Week 54 (20 Dec 2027 to 26 Dec 2027) · Math & Geometry
- [ ] Mon · 141. [Pow(x n)](https://leetcode.com/problems/powx-n/) · Medium
- [ ] Wed · 142. [Multiply Strings](https://leetcode.com/problems/multiply-strings/) · Medium
- [ ] Fri · 143. [Detect Squares](https://leetcode.com/problems/detect-squares/) · Medium

### Week 55 (27 Dec 2027 to 02 Jan 2028) · Bit Manipulation
- [ ] Mon · 144. [Single Number](https://leetcode.com/problems/single-number/) · Easy
- [ ] Wed · 145. [Number of 1 Bits](https://leetcode.com/problems/number-of-1-bits/) · Easy
- [ ] Fri · 146. [Counting Bits](https://leetcode.com/problems/counting-bits/) · Easy

### Week 56 (03 Jan 2028 to 09 Jan 2028) · Revision (no new problems)
- [ ] Redo every problem marked failed or hinted
- [ ] Re-solve 3 random solved problems, 25 min timer

### Week 57 (10 Jan 2028 to 16 Jan 2028) · Bit Manipulation
- [ ] Mon · 147. [Reverse Bits](https://leetcode.com/problems/reverse-bits/) · Easy
- [ ] Wed · 148. [Missing Number](https://leetcode.com/problems/missing-number/) · Easy
- [ ] Fri · 149. [Sum of Two Integers](https://leetcode.com/problems/sum-of-two-integers/) · Medium

### Week 58 (17 Jan 2028 to 23 Jan 2028) · Bit Manipulation
- [ ] Mon · 150. [Reverse Integer](https://leetcode.com/problems/reverse-integer/) · Medium

## Phase 3 · Interview ready (after Phase 2 until you start applying)

Weekly: 1 timed mock (2 problems, 45 min), 3 random redos, 1 topic you are weakest in. Explain your approach aloud.
