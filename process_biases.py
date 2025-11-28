import pandas as pd
import os
import glob

def main():
    # Define the source directory and pattern
    source_dir = os.path.expanduser("~/cognitive_bias")
    pattern = os.path.join(source_dir, "cognitive_bias_master_part*.csv")
    
    # List all matching files
    files = sorted(glob.glob(pattern))
    
    if not files:
        print("No files found matching the pattern.")
        return

    print(f"Found {len(files)} files to process:")
    for f in files:
        print(f" - {os.path.basename(f)}")

    # Read and concatenate
    dfs = []
    for f in files:
        try:
            df = pd.read_csv(f)
            dfs.append(df)
        except Exception as e:
            print(f"Error reading {f}: {e}")

    if not dfs:
        print("No data loaded.")
        return

    combined_df = pd.concat(dfs, ignore_index=True)
    print(f"Total rows before deduplication: {len(combined_df)}")

    # Remove duplicates
    # We'll assume the first column is the key, or just drop full duplicates
    # Let's drop full duplicates first
    combined_df.drop_duplicates(inplace=True)
    
    # If there's a specific column for the name (likely the first one), we might want to dedup on that too?
    # Let's check columns. Assuming 'Mental Model' or similar is the first one.
    # We'll just sort by the first column.
    first_col = combined_df.columns[0]
    print(f"Sorting by column: {first_col}")
    
    combined_df.sort_values(by=first_col, inplace=True)
    
    # Remove duplicates based on the first column (keeping the first occurrence)
    # This is safer if there are slight variations in description but same name
    combined_df.drop_duplicates(subset=[first_col], keep='first', inplace=True)

    print(f"Total rows after deduplication: {len(combined_df)}")

    # Save to master file
    output_file = "Master_Cognitive_Biases.csv"
    combined_df.to_csv(output_file, index=False)
    print(f"Saved master file to {output_file}")

if __name__ == "__main__":
    main()
