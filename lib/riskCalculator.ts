export function calculateRisk(comments: any[]) {
    let risk = 0;
  
    comments.forEach((c) => {
      // Risk is only removed if integrated is TRUE
      if (!c.integrated) {
        if (c.priority === "HIGH") risk += 3;
        if (c.priority === "MEDIUM") risk += 2;
        if (c.priority === "MINOR") risk += 1;
      }
    });
  
    return risk;
  }
