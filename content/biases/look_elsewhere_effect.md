---
title: "Look-elsewhere Effect"
bias_id: "look_elsewhere_effect"
category: "Related Concepts"
subcategory: "Statistics"
domain_tags: "statistics; science; research"
short_definition: "A phenomenon in statistics where a large number of comparisons increases the probability of finding a significant result by chance."
wiki_url: "https://en.wikipedia.org/wiki/Multiple_comparisons_problem"
source_url: "https://en.wikipedia.org/wiki/Multiple_comparisons_problem"
source_name: "Wikipedia"
generator_model: "qwen3.6:35b-a3b"
generated_at: "2026-07-12T23:26:06.329445+00:00"
review_status: "ai-generated-unreviewed"
---

## Definition

The "Look-elsewhere effect" is a statistical phenomenon closely related to the multiple comparisons problem. It occurs when a large number of statistical tests are performed on the same dataset, thereby increasing the probability of finding a significant result by chance alone. While a stated confidence level generally applies only to each test considered individually, the overall probability of making at least one false positive (Type I error) increases as the number of inferences grows. This effect is particularly relevant when researchers simultaneously consider a set of statistical inferences or estimate a subset of selected parameters based on observed values without adjusting for the multiplicity of tests.

## How it works

The mechanism behind this effect relies on the accumulation of error rates across multiple independent trials. Each individual statistical test carries its own inherent risk of a Type I error, which is the incorrect rejection of a true null hypothesis. For example, if a single test is performed at the 5% significance level and the null hypothesis is true, there is only a 5% risk of incorrectly rejecting it. However, when multiple tests are conducted, these individual risks compound.

If 100 independent tests are each conducted at the 5% level, and all corresponding null hypotheses are true, the expected number of incorrect rejections (false positives) is five. If the tests are statistically independent, the probability of obtaining at least one incorrect rejection rises to approximately 99.4%. This inflation of error rates also applies to confidence intervals; while a single interval with 95% coverage probability will contain the true parameter value in 95% of samples, considering 100 such intervals simultaneously results in an expected five non-covering intervals and a 99.4% probability that at least one fails to contain the population parameter.

The family-wise error rate (FWER) is the metric used to measure this probability of false positives across a series of tests. The larger the number of inferences made, the more likely erroneous inferences become. Mathematically, for $m$ independent comparisons, the FWER ($\bar{\alpha}$) is calculated as:

$$ \bar{\alpha} = 1 - (1 - \alpha_{\text{per comparison}})^m $$

Unless the tests are perfectly positively dependent, the FWER increases as the number of comparisons increases. Even without assuming independence, Boole’s inequality provides an upper bound: $\bar{\alpha} \leq m \cdot \alpha_{\text{per comparison}}$.

## Evidence and limitations

The cited material documents that the problem of multiple comparisons received increased attention in the 1950s through the work of statisticians such as Tukey and Scheffé. Subsequent decades saw the development of numerous procedures to address this issue, culminating in the first international conference on multiple comparison procedures in Tel Aviv in 1996. Researchers such as Emmanuel Candès and Vladimir Vovk are noted as active in this field.

A significant limitation of traditional correction methods is their applicability. Classical methods like the Bonferroni correction are easy to understand but are often overly conservative, potentially reducing statistical power. In contrast, modern approaches like the Holm–Bonferroni method or the Benjamini-Hochberg procedure offer more nuanced controls. For large-scale testing involving thousands of hypotheses, such as in genomics where tens of thousands of genes are measured, traditional methods may be insufficient. In these contexts, controlling the False Discovery Rate (FDR)—the expected proportion of false positives among all significant tests—is often preferred over controlling the FWER, especially in exploratory studies.

Furthermore, assessing whether any alternative hypotheses are true requires careful meta-testing. Using a Poisson distribution to model significant results can indicate if true positives exist among the findings. For instance, if 1000 independent tests at $\alpha = 0.05$ yield more than 61 significant results, it is highly likely that some correspond to true alternative hypotheses. However, this approach has limitations: it can overstate evidence when test statistics are positively correlated, a common occurrence in practice.

## Examples

The cited material provides specific illustrations of how the look-elsewhere effect manifests in practical scenarios:

1.  **Educational Interventions:** Consider a study comparing a new teaching method to a standard one. If students are compared across multiple attributes such as grammar, spelling, organization, and content, it becomes increasingly likely that the groups will appear to differ on at least one attribute due to random sampling error alone, even if the treatment has no real effect.
2.  **Medical Efficacy:** Similarly, when evaluating a drug’s efficacy based on the reduction of various disease symptoms, considering more symptoms increases the likelihood that the drug will appear superior in at least one category purely by chance.

In both examples, confidence that a result will generalize to independent data is weaker when derived from an analysis involving multiple comparisons compared to a single comparison. The text also notes that the practice of trying many unadjusted comparisons to find significance, whether unintentionally or deliberately, is known as "p-hacking." Additionally, the source references an xkcd comic illustrating this problem using jelly beans and acne, highlighting how data dredging can lead to implausible correlations.

## How to reduce its influence

To mitigate the inflation of false positive rates, several statistical techniques have been developed to make tests more stringent:

*   **Bonferroni Correction:** This is the most conservative method, free of dependence assumptions. It adjusts the per-comparison significance level by dividing the desired FWER ($\alpha$) by the number of tests ($m$): $\alpha_{\text{per comparison}} = \alpha / m$.
*   **Šidák Correction:** For independent comparisons, this method is marginally less conservative than Bonferroni, calculating the per-comparison level as $1 - (1 - \alpha)^{1/m}$.
*   **Holm–Bonferroni Method:** This step-down procedure uniformly delivers more power than simple Bonferroni by testing the lowest p-value against the strictest criterion and higher p-values against progressively less strict criteria.
*   **False Discovery Rate (FDR) Control:** In exploratory large-scale testing, controlling FDR is often preferred to identify "candidate positives" for rigorous follow-up.
*   **Meta-testing:** Using Poisson distributions or normal quantile plots of standardized Z-scores can help assess whether observed significant results exceed expectations under the null hypothesis.

## References

- [Source 1: Wikipedia](https://en.wikipedia.org/wiki/Multiple_comparisons_problem)
