---
title: "Base Rate Fallacy"
bias_id: "base_rate_fallacy"
category: "Judgment"
subcategory: "Probability"
domain_tags: "psychology; decision-making; probability"
short_definition: "Base rate fallacy occurs when individuals tend to ignore the base rate or general prevalence in favor of information pertaining only to a specific case, leading to incorrect probabilistic judgments and decisions."
wiki_url: "https://en.wikipedia.org/wiki/Base_rate_fallacy"
source_url: "https://en.wikipedia.org/wiki/Base_rate_fallacy"
source_name: "Wikipedia"
generator_model: "qwen3.6:35b-a3b"
generated_at: "2026-07-13T01:38:48.136032+00:00"
review_status: "ai-generated-unreviewed"
---

## Definition

The base rate fallacy, also known as base rate neglect or base rate bias, is a cognitive error in which individuals tend to ignore general prevalence data (the base rate) in favor of specific, individuating information when making probabilistic judgments. This phenomenon is a specific form of extension neglect, where the prior probability of an event is disregarded in light of new evidence. In legal contexts involving statistical tests, such as DNA analysis, this error is frequently referred to as the prosecutor’s fallacy or defense attorney’s fallacy. These terms were introduced by William C. Thompson and Edward Schumann in 1987, although subsequent arguments suggest their definition extends beyond strict errors in base rates or Bayes's theorem to include other invalid imputations of guilt.

## How it works

The mechanism behind the base rate fallacy involves a failure to integrate prior probabilities with new evidence correctly. When presented with specific case details, people often overweight this individuating information and underweight the statistical baseline of the population. This leads to incorrect posterior probability estimates. The error is particularly pronounced in the "false positive paradox," where the high accuracy of a test is outweighed by the low prevalence of the condition being tested for.

Mathematically, the fallacy arises from confusing conditional probabilities. For instance, individuals may confuse the probability of a positive test result given the presence of a condition ($P(\text{Positive} | \text{Condition})$) with the probability of having the condition given a positive test result ($P(\text{Condition} | \text{Positive})$). The latter requires accounting for the base rate of the condition in the population. When the prevalence of a condition is low, even a highly accurate test can produce more false positives than true positives because the pool of non-affected individuals is vastly larger than the pool of affected individuals. Consequently, a small percentage of this large negative group generates a significant number of false alarms, dominating the total number of positive results.

## Evidence and limitations

Empirical research in psychology confirms that people prefer individuating information over general statistical data when both are available. In experiments involving hypothetical students, participants ignored relevant GPA distribution statistics when provided with descriptive profiles, even when those descriptions were irrelevant to academic performance. This finding has been used to critique the utility of interviews in admissions processes, suggesting they add little predictive value beyond basic statistics.

Daniel Kahneman and Amos Tversky attributed this tendency to the "representativeness heuristic," where judgments are based on how closely a specific case resembles a prototype rather than on statistical likelihood. Richard Nisbett has further argued that biases like the fundamental attribution error are instances of base rate neglect, as people ignore consensus information about situational behavior in favor of dispositional explanations.

However, there is considerable debate regarding the universality of this fallacy. While the heuristics-and-biases program emphasizes findings that human probabilistic thinking is fundamentally flawed, other researchers argue that conclusions depend heavily on how information is formatted. Evidence suggests that base rate neglect is not inevitable but is influenced by cognitive processing modes. For example, when statistical data is presented as natural frequencies (e.g., "1 out of 1000") rather than abstract probabilities or percentages, people’s inferences align more closely with Bayes's theorem. This format preserves the nested-set structure of the data, making the relationship between true positives and false positives transparent. Conversely, systematic sampling formats that fix base rates a priori do not facilitate this reasoning. Thus, the limitation of the fallacy is not necessarily a fixed cognitive defect but a sensitivity to information presentation.

## Examples

**Medical Testing:**
Consider a disease with a 2% prevalence in a population of 1,000 people (20 infected). A test has a 5% false positive rate and 0% false negative rate. While the test is "95% accurate," applying it to this low-prevalence group yields 20 true positives and 49 false positives (5% of the 980 healthy individuals). The probability that a person with a positive result is actually infected is only $20/69$, or approximately 29%. A tester accustomed to high-prevalence populations might incorrectly assume a positive result indicates infection, illustrating the counter-intuitive nature of the fallacy.

**Law Enforcement:**
In a scenario where one in 1,000 drivers is drunk and breathalyzers have a 5% false positive rate, a random stop resulting in a positive test does not imply a 95% chance of drunkenness. Using Bayes's theorem, the probability that the driver is actually drunk is approximately 2%. The vast majority of positive results are false alarms because the base rate of sober drivers is so high.

**Terrorism Screening:**
In a city of one million with 100 terrorists, an alarm system with 1% false positive and false negative rates would trigger for 99 terrorists and 9,999 non-terrorists. The probability that a person triggering the alarm is a terrorist is less than 1%. This illustrates why predictive algorithms for low-base-rate events often fail due to the sheer volume of false positives, making investigation cost-prohibitive.

**Legal Cases:**
In the Sally Clark case, expert testimony incorrectly calculated the probability of two SIDS deaths by squaring the rate of a single death, ignoring the base rate and potential genetic correlations. Similarly, in the O.J. Simpson trial, the defense correctly argued that matching blood characteristics shared by 1 in 400 people was insufficient evidence without considering the larger population context.

## How to reduce its influence

To mitigate the base rate fallacy, information should be presented in formats that facilitate natural frequency reasoning rather than abstract probabilities. Teaching individuals to translate Bayesian problems into natural frequencies helps clarify the relationship between true and false positives. Graphical representations, such as icon arrays or hypothetical outcome plots, also improve inference accuracy by visualizing the nested-set structure of the data. In professional contexts, such as healthcare, organizations like the Cochrane Collaboration recommend using these formats to communicate statistics effectively. Additionally, recognizing that base rates are preserved in natural sampling but lost in systematic sampling can help experts avoid erroneous conclusions when interpreting diagnostic or screening results.

## References

- [Source 1: Wikipedia](https://en.wikipedia.org/wiki/Base_rate_fallacy)
