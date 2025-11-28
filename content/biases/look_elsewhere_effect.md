---
title: "Look-elsewhere Effect"
bias_id: "look_elsewhere_effect"
category: "Judgment"
subcategory: "Statistics"
domain_tags: "statistics; science; research"
short_definition: "A phenomenon in statistics where a large number of comparisons increases the probability of finding a significant result by chance."
wiki_url: "https://en.wikipedia.org/wiki/Multiple_comparisons_problem"
---

 **Look-Elsewhere Effect: A Statistical Phenomenon That Boosts False Positives**

The Look-Elsewhere Effect, a statistical phenomenon, is a significant concern in research and decision-making when multiple comparisons are made on the same dataset. In essence, it highlights that as the number of comparisons increases, so does the probability of finding a statistically significant result by chance.

**What it is:**
The Look-Elsewhere Effect occurs due to the multiple comparisons problem or multiplicity issue. This problem arises when a statistical analysis involves numerous simultaneous tests, each having the potential to produce a "discovery." A stated confidence level generally applies only to each test considered individually; however, there's often a desire to have a confidence level for the entire family of simultaneous tests. The probability of false positives is measured through the family-wise error rate (FWER). As the number of inferences made in a series of tests increases, erroneous inferences become more likely.

**Why it happens:**
The Look-Elsewhere Effect can be traced back to the 1950s with the work of statisticians like Tukey and Scheffé. This issue is particularly relevant today due to advancements in technology that enable researchers to perform numerous tests quickly. In evolutionary terms, this bias may have evolved as a byproduct of our innate curiosity and propensity for pattern-seeking behavior.

**Examples:**
1. **Business**: Suppose a company tests various marketing strategies on different subsets of customers. If they compare multiple attributes, such as response rates, click-through rates, and purchase intent, it becomes more likely that one strategy appears superior due to random sampling error alone.
2. **Daily Life**: When individuals attempt to identify patterns in stock prices or sports results, they may find correlations that seem meaningful but are merely a result of the Look-Elsewhere Effect.
3. **History**: The Look-Elsewhere Effect contributed to the failure of alchemy and phrenology in the 19th century. These pseudosciences relied on numerous measurements or tests, which led to an overestimation of their accuracy and widespread acceptance despite lacking empirical evidence.

**How to avoid it:**
To mitigate the Look-Elsewhere Effect, researchers can employ several strategies:
  1. **Bonferroni Correction**: This method adjusts the significance threshold for individual comparisons proportionally to the total number of tests conducted. For instance, if 100 tests are performed at a 5% significance level, each test would require a stricter 0.0005 (5/100) significance level to ensure a family-wise error rate of approximately 5%.
  2. **False Discovery Rate**: This approach allows for some false positives while maintaining a low overall error rate. It's particularly useful in large-scale testing scenarios, such as genetic association studies or microarray analyses.
  3. **Data Mining and P-hacking**: Researchers should be aware of data mining and p-hacking, which involve exploring the dataset and conducting multiple tests until a statistically significant result is found. To prevent this, researchers can predefine their analysis plan before examining the data.

**References:**
- [Wikipedia Entry](https://en.wikipedia.org/wiki/Multiple_comparisons_problem)